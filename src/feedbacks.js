import { cgOption, runlevelOption } from './choices.js'
import { CgState } from './protocol.js'

export function getFeedbacks(self) {
	const cg = cgOption(self)
	const status = (options) => self.controller?.status.get(Number(options.cg))

	return {
		cg_state: {
			type: 'boolean',
			name: 'CG state',
			description: 'True while the CG is in the chosen state, whoever started it.',
			defaultStyle: { bgcolor: 0xcc0000, color: 0xffffff },
			options: [
				cg,
				{
					id: 'state',
					type: 'dropdown',
					label: 'State',
					default: CgState.Playing,
					choices: [
						{ id: CgState.Playing, label: 'Playing' },
						{ id: CgState.Paused, label: 'Paused' },
						{ id: CgState.Stopping, label: 'Stopping' },
						{ id: CgState.Idle, label: 'Idle' },
						{ id: CgState.Unknown, label: 'Unknown (no connection)' },
					],
				},
			],
			callback: ({ options }) => status(options)?.state === options.state,
		},
		runlevel_active: {
			type: 'boolean',
			name: 'Runlevel is on CG',
			description: 'True while this runlevel is playing or paused on the CG, whoever started it.',
			defaultStyle: { bgcolor: 0xcc0000, color: 0xffffff },
			options: [runlevelOption(self), cg],
			callback: ({ options }) => {
				const current = status(options)
				if (!current?.runlevel) return false
				const active = current.state === CgState.Playing || current.state === CgState.Paused
				return active && current.runlevel === self.controller.runlevelName(options.runlevel)
			},
		},
	}
}
