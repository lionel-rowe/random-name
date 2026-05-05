import { load } from 'cheerio'
import { stringify } from '@std/csv'
import { HttpSaver } from '@li/http-saver'

const a = 'a'.codePointAt(0)!
const alphabet = Array.from({ length: 26 }, (_, i) => String.fromCharCode(a + i))
const pairs = alphabet.flatMap((x) => alphabet.map((y) => `${x}*${y}`))

const url = new URL('https://www.taliesin-arlein.net/names/search.php')

const httpSaver = new HttpSaver()

httpSaver.getKey = () => 'res'
httpSaver.getFileName = async (req) => {
	const x = String(req.body?.data)
	const r = new Request(url, {
		method: 'POST',
		body: x,
	})
	for (const [k, v] of Object.entries(req.headers)) {
		r.headers.set(k, String(v))
	}

	const bareFileName = String((await r.formData()).get('search_surname')).replaceAll(/\*/g, '_')

	return `${url.hostname}/${bareFileName}.json`
}

using _ = httpSaver.stubFetch()

const names = new Map<string, { count: number; rank: number }>()

for (const pair of pairs) {
	const body = new FormData()
	for (
		const [k, v] of [
			['search_surname', pair],
			['sortby', 'sortby_number'],
			['goforit', 'yes'],
		]
	) {
		body.append(k, v)
	}

	const res = await fetch(url, { method: 'POST', body })

	const text = await res.text()
	const $ = load(text)

	const $table = $(
		[...$('table')].find((el) => {
			return !$(el).closest('form').length
		})!,
	)

	$table.find('table > tbody > tr').each((_, el) => {
		const $tds = $(el).find('td')
		const surname = $tds.eq(0).text().trim()
		const count = $tds.eq(1).text().trim()
		const rank = $tds.eq(2).text().trim()

		if (!surname || !count) return

		names.set(surname, {
			count: parseInt(count.replaceAll(',', '')),
			rank: parseInt(rank.replaceAll(/[=,]/g, '')),
		})
	})
}

await Deno.writeTextFile(
	'data/surnames.csv',
	stringify(
		[...names.entries()].sort(([, a], [, b]) => a.rank - b.rank).map(([surname, { count, rank }]) => ({
			Rank: rank,
			Name: surname,
			Count: count,
		})),
		{
			columns: ['Rank', 'Name', 'Count'],
			bom: true,
		},
	),
)
