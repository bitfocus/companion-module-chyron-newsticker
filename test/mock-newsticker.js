import { createServer } from 'node:http'

/** Imitates the NewsTicker pages this module relies on, including its old-style HTML */
export async function startMock({ username = 'user', password = 'pass', runlevels, delay = 0 } = {}) {
	const mock = {
		runlevels: runlevels ?? [
			['12', 'Test Bug'],
			['5', 'News &amp; Weather'],
		],
		cgs: new Map(),
		onAir: new Map(),
		pageDelay: 0,
		commands: [],
		statusRequests: 0,
		pageRequests: 0,
		unauthorized: 0,
		statusDelay: 0,
		brokenPlay: false,
	}
	const submit = (value) => `<INPUT TYPE="SUBMIT" NAME="action" VALUE="${value}">`
	const loginPage = () =>
		`<html><title>NewsTicker: Broadcast</title>` +
		[...mock.onAir]
			.filter(([cg]) => ['playing', 'paused'].includes(mock.cgs.get(cg)))
			.map(
				([cg, name]) =>
					`<form method=post action="/cgi-bin/Ticker.pl" name="fm2"><INPUT TYPE="HIDDEN" NAME="cgname" VALUE="${cg}"><BR><CENTER>` +
					`<B>${name}</B> broadcasting \n\t\ton <B>CG name ${cg}</B> since Today, 4:42 pm<BR>${submit('Monitor Broadcast')}</form>`,
			)
			.join('') +
		`<form method=post action="/cgi-bin/Ticker.pl"><select name="runlevel">` +
		mock.runlevels.map(([id, name]) => `<option value="${id}">${name}`).join('\n') +
		`</select>${submit('Broadcast')}${submit('Cancel')}</form></html>`
	const buttonsPage = (cg) => {
		const state = mock.cgs.get(cg) ?? 'idle'
		const buttons = { playing: ['Pause', 'Stop'], paused: ['Continue', 'Stop'], stopping: ['Stop'], idle: [] }[state]
		return `<html><form>${[...buttons, 'Exit'].map(submit).join('')}<INPUT TYPE="BUTTON" NAME="action" VALUE="Help"></form></html>`
	}

	const server = createServer(async (req, res) => {
		let body = ''
		for await (const chunk of req) body += chunk
		const send = (status, html) => res.writeHead(status, { 'Content-Type': 'text/html' }).end(html)

		if (req.headers.authorization !== 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64')) {
			mock.unauthorized++
			return send(401, 'Authorization Required')
		}
		const url = new URL(req.url, 'http://mock')
		if (url.pathname !== '/cgi-bin/Ticker.pl') return send(404, 'Not Found')
		if (delay) await new Promise((r) => setTimeout(r, delay))

		const q = req.method === 'POST' ? new URLSearchParams(body) : url.searchParams
		if (req.method === 'GET' && q.get('doLogin') === 'Ticker::Broadcast') {
			mock.pageRequests++
			const page = loginPage()
			if (mock.pageDelay) await new Promise((r) => setTimeout(r, mock.pageDelay))
			return send(200, page)
		}
		if (q.get('module') !== 'Ticker::Broadcast') return send(200, '<html>Main Menu</html>')

		if (req.method === 'GET' && q.get('screen') === 'displayBroadcast') {
			mock.statusRequests++
			const page = buttonsPage(q.get('cgnum'))
			if (mock.statusDelay) await new Promise((r) => setTimeout(r, mock.statusDelay))
			return send(200, page)
		}
		if (req.method === 'POST' && q.get('screen') === 'broadcast' && q.get('action') === 'Broadcast') {
			const cg = q.get('cgname').replace('cgname', '')
			mock.commands.push(`play ${q.get('runlevel')} on ${cg}`)
			if (mock.brokenPlay) return send(200, loginPage())
			mock.cgs.set(cg, 'playing')
			mock.onAir.set(cg, mock.runlevels.find(([id]) => id === q.get('runlevel'))[1])
			const src = `/cgi-bin/Ticker.pl?module=Ticker::Broadcast&screen=displayBroadcast&action=Buttons&cgnum=${cg}`
			return send(200, `<html><iframe id="DEBUG"></iframe><iframe src="${src}"></iframe></html>`)
		}
		if (req.method === 'POST' && q.get('screen') === 'broadcastButtons') {
			const cg = q.get('cgnum')
			const action = q.get('action')
			mock.commands.push(`${action} ${cg}`)
			mock.cgs.set(cg, { Pause: 'paused', Continue: 'playing', Stop: 'idle' }[action])
			return send(200, action === 'Stop' ? loginPage() : buttonsPage(cg))
		}
		return send(200, '<html>Main Menu</html>')
	})
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
	mock.host = `127.0.0.1:${server.address().port}`
	mock.close = () => {
		server.closeAllConnections()
		return new Promise((resolve) => server.close(resolve))
	}
	return mock
}
