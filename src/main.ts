import { parse } from '@std/csv'
import { sample } from '@std/random'
import { assert } from '@std/assert/assert'
import { NameCaser } from './nameCase.ts'
import { Command, EnumType } from '@cliffy/command'

const binaryGenders = ['masc', 'fem'] as const
type NameKind = typeof nameKind[number]
const nameKind = [...binaryGenders, 'surname'] as const
const genders = [...binaryGenders, 'unisex'] as const
const genderOptions = [...genders, 'any'] as const
const genderOptionType = new EnumType(genderOptions)

const nameCaser = new NameCaser()

async function getNameMap(gender: NameKind) {
	const fileName = ({
		masc: 'boys-names.csv',
		fem: 'girls-names.csv',
		surname: 'surnames.csv',
	} as const)[gender]

	const data = parse(
		await Deno.readTextFile(`./data/${fileName}`),
		{
			skipFirstRow: true,
			columns: ['rank', 'name', 'count'],
		},
	)

	const map = new Map<string, number>()
	for (const { name, count } of data) {
		const c = parseInt(count.trim().replaceAll(',', ''))
		assert(!isNaN(c))
		map.set(name.trim(), c)
	}

	return map
}

function pickName(names: Map<string, number>) {
	return sample(
		[...names.keys()],
		{ weights: [...names.values()] },
	) ?? ''
}

function printNames(n: number, getter: () => { forename: string; surname: string }) {
	for (let i = 0; i < n; ++i) {
		const { forename, surname } = getter()
		console.info(nameCaser.convert(`${forename} ${surname}`))
	}
}

new Command()
	.name('random-name')
	.description('A simple random name generator.')
	.type('gender-option', genderOptionType)
	.option('-g, --gender <gender:gender-option>', 'The gender of the name to generate', { default: 'any' })
	.option('-n, --number <number:number>', 'The number of names to generate', { default: 1 })
	.action(async (options) => {
		const names = {
			masc: await getNameMap('masc'),
			fem: await getNameMap('fem'),
			surname: await getNameMap('surname'),
		}

		switch (options.gender) {
			case 'masc':
			case 'fem': {
				const { gender } = options
				printNames(
					options.number,
					() => {
						const forename = pickName(names[gender])
						const surname = pickName(names.surname)
						return { forename, surname }
					},
				)

				break
			}
			case 'unisex': {
				printNames(
					options.number,
					() => {
						const gender = sample(['masc', 'fem'] as const)!
						const other = binaryGenders.find((g) => g !== gender)!

						const diff = new Map(names[gender])

						for (const [name, count] of diff) {
							const otherCount = names[other].get(name) ?? 0

							/**
							 * Multiply instead of add to bias towards names that are common in both genders,
							 * e.g. `1_000 * 3 == 3_000`, but `100 * 100 == 10_000`
							 *
							 * Then square root to prevent biasing too much towards the most common names
							 */
							const newCount = (count * otherCount) ** (1 / 2)

							if (!newCount) diff.delete(name)
							else diff.set(name, newCount)
						}

						const forename = pickName(diff)
						const surname = pickName(names.surname)
						return { forename, surname }
					},
				)
				break
			}
			case 'any': {
				printNames(
					options.number,
					() => {
						const gender = sample(['masc', 'fem'] as const)!
						const forename = pickName(names[gender])
						const surname = pickName(names.surname)
						return { forename, surname }
					},
				)
				break
			}
			default: {
				// type checking to ensure all cases are handled
				const _: never = options.gender
				throw new Error('Invalid gender')
			}
		}
	})
	.parse(Deno.args)
