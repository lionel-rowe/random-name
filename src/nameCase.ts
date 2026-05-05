/**
 * TypeScript port of Lingua::EN::NameCase (v1.19) core behavior.
 * https://api.metacpan.org/v1/source/BARBIE/Lingua-EN-NameCase-1.19/lib/Lingua/EN/NameCase.pm
 * License: artistic_2
 */

// deno-fmt-ignore
const POST_NOMINAL_INITIALS = new Map([
	'VC', 'GC', 'KG', 'LG', 'KT', 'LT', 'KP', 'GCB', 'OM', 'GCSI', 'GCMG', 'GCIE', 'GCVO', 'GBE',
	'CH', 'KCB', 'DCB', 'KCSI', 'KCMG', 'DCMG', 'KCIE', 'KCVO', 'DCVO', 'KBE', 'DBE', 'CB', 'CSI',
	'CMG', 'CIE', 'CVO', 'CBE', 'DSO', 'LVO', 'OBE', 'ISO', 'MVO', 'MBE', 'IOM', 'CGC', 'RRC', 'DSC',
	'MC', 'DFC', 'AFC', 'ARRC', 'OBI', 'DCM', 'CGM', 'GM', 'IDSM', 'DSM', 'MM', 'DFM', 'AFM', 'SGM',
	'IOM', 'CPM', 'QGM', 'RVM', 'BEM', 'QPM', 'QFSM', 'QAM', 'CPM', 'MSM', 'ERD', 'VD', 'TD', 'UD',
	'ED', 'RD', 'VRD', 'AE',
	'PC', 'ADC', 'QHP', 'QHS', 'QHDS', 'QHNS', 'QHC', 'SCJ', 'J', 'LJ', 'QS', 'SL', 'QC', 'KC', 'JP',
	'DL', 'MP', 'MSP', 'MSYP', 'AM', 'AM', 'MLA', 'MEP', 'DBEnv', 'DConstMgt', 'DREst', 'EdD', 'DPhil',
	'PhD', 'DLitt', 'DSocSci', 'MD', 'EngD', 'DD', 'LLD', 'DProf', 'MA', 'MArch', 'MAnth', 'MSc',
	'MMORSE', 'MMath', 'MMathStat', 'MPharm', 'MPhil', 'MSc', 'MSci', 'MSt', 'MRes', 'MEng', 'MChem',
	'MBiochem', 'MSocSc', 'MMus', 'LLM', 'BCL', 'MPhys', 'MComp', 'MAcc', 'MFin', 'MBA', 'MPA', 'MEd',
	'MEP', 'MEnt', 'MCGI', 'MGeol', 'MLitt', 'MEarthSc', 'MClinRes', 'BA', 'BSc', 'LLB', 'BEng',
	'MBChB', 'FdA', 'FdSc', 'FdEng', 'PgDip', 'PgD', 'PgCert', 'PgC', 'PgCLTHE', 'AUH', 'AKC', 'AUS',
	'HNC', 'HNCert', 'HND', 'HNDip', 'DipHE', 'Dip', 'OND', 'CertHE', 'ACSM', 'MCSM', 'DIC', 'AICSM',
	'ARSM', 'ARCS', 'LLB', 'LLM', 'BCL', 'MJur', 'DPhil', 'PhD', 'LLD', 'DipLP', 'FCILEx', 'GCILEx',
	'ACILEx', 'CQSW', 'DipSW', 'BSW', 'MSW', 'FCILT', 'CMILT', 'MILT', 'CPL', 'CTP', 'CML', 'PLS',
	'CTL', 'DLP', 'PLog', 'EJLog', 'ESLog', 'EMLog', 'JrLog', 'Log', 'SrLog', 'BArch', 'MArch', 'ARB',
	'RIBA', 'RIAS', 'RIAI', 'RSAW', 'MB', 'BM', 'BS', 'BCh', 'BChir', 'MRCS', 'FRCS', 'MS', 'MCh.',
	'MRCP', 'FRCP', 'MRCPCH', 'FRCPCH', 'MRCPath', 'MFPM', 'FFPM', 'BDS', 'MRCPsych', 'FRCPsych',
	'MRCOG', 'FRCOG', 'MCEM', 'FCEM', 'FRCA', 'FFPMRCA', 'MRCGP', 'FRCGP', 'BSc', 'MScChiro',
	'MChiro', 'MSc', 'DC', 'LFHOM', 'MFHOM', 'FFHOM', 'FADO', 'FBDO', 'FCOptom', 'MCOptom', 'MOst',
	'DPT', 'MCSP', 'FCSP.', 'SROT', 'MSCR', 'FSCR.', 'CPhT', 'RN', 'VN', 'RVN', 'BVSc', 'BVetMed',
	'VetMB', 'BVM&S', 'MRCVS', 'FRCVS', 'FAWM', 'PGCAP', 'PGCHE', 'PGCE', 'PGDE', 'BEd', 'NPQH', 'QTS',
	'CSci', 'CSciTeach', 'RSci', 'RSciTech', 'CEng', 'IEng', 'EngTech', 'ICTTech', 'DEM', 'MM',
	'CMarEng', 'CMarSci', 'CMarTech', 'IMarEng', 'MarEngTech', 'RGN', 'SRN', 'RMN', 'RSCN', 'SEN',
	'EN', 'RNMH', 'RN', 'RM', 'RN1', 'RNA', 'RN2', 'RN3', 'RNMH', 'RN4', 'RN5', 'RNLD', 'RN6', 'RN8',
	'RNC', 'RN7', 'RN9', 'RHV', 'RSN', 'ROH', 'RFHN', 'SPAN', 'SPMH', 'SPCN', 'SPLD', 'SPHP', 'SCHM',
	'SCLD', 'SPCC', 'SPDN', 'V100', 'V200', 'V300', 'LPE', 'MSc',
].map((s) => [s.toLowerCase(), s]))

const POST_NOMINAL_INITIAL_RE = new RegExp(
	String.raw`\b(?:${
		[...POST_NOMINAL_INITIALS.keys()]
			.sort((a, b) => b.length - a.length)
			.map(RegExp.escape)
			.join('|')
	})$`,
	'i',
)

const cache = new Map<string, { source: string; flags: string }>()
function unicodify(re: RegExp) {
	const cacheKey = String(re)
	const cached = cache.get(cacheKey)
	if (cached != null) return new RegExp(cached.source, cached.flags)

	const w = String.raw`\p{L}\p{M}\p{N}`
	const source = re.source
		.replaceAll(/\\w/g, String.raw`[${w}]`)
		.replaceAll(/\\W/g, String.raw`[^${w}]`)
		.replaceAll(/\\s/g, String.raw`\p{space}`)
		.replaceAll(/\\S/g, String.raw`\P{space}`)
		.replaceAll(/\\d/g, String.raw`\p{N}`)
		.replaceAll(/\\D/g, String.raw`\P{N}`)
		.replaceAll(/\\b/g, String.raw`(?:(?<![${w}])(?=[${w}])|(?<=[${w}])(?![${w}]))`)
		.replaceAll(/\\B/g, String.raw`(?:(?<=[${w}])(?=[${w}])|(?<![${w}])(?<![${w}]))`)

	const out = new RegExp(source, [...new Set(re.flags + 'v')].join(''))
	cache.set(cacheKey, out)
	return out
}

// deno-lint-ignore no-explicit-any
function replace(s: string, re: RegExp, replacement: string | ((...args: any[]) => string)) {
	re = unicodify(re)

	// redundant ternary necessary due to TypeScript's inability to infer that the function overloads of `String.prototype.replace` are mutually exclusive
	return typeof replacement === 'string' ? s.replace(re, replacement) : s.replace(re, replacement)
}

function capitalizeInitials(value: string): string {
	return replace(value, /\b(\w)/g, (_full, ch: string) => ch.toUpperCase())
}

type NameCaseOptions = {
	hebrewNames: boolean
	spanishNames: boolean
	romanNumerals: boolean
	postnominals: boolean
}

const defaultOptions: NameCaseOptions = {
	hebrewNames: true,
	spanishNames: false,
	romanNumerals: true,
	postnominals: true,
}

const mcRegex = unicodify(/\bMac[A-Za-z]{2,}[^aciozj]\b|\bMc/)

// deno-fmt-ignore
const MACCEPTIONS = new Map([
	['MacEvicius', 'Macevicius'],
	['MacHado', 'Machado'],
	['MacHar', 'Machar'],
	['MacHin', 'Machin'],
	['MacHlin', 'Machlin'],
	['MacIas', 'Macias'],
	['MacIulis', 'Maciulis'],
	['MacKie', 'Mackie'],
	['MacKle', 'Mackle'],
	['MacKlin', 'Macklin'],
	['MacQuarie', 'Macquarie'],
	['MacOmber', 'Macomber'],
	['MacIn', 'Macin'],
	['MacKintosh', 'Mackintosh'],
	['MacKen', 'Macken'],
	['MacHen', 'Machen'],
	['Macisaac', 'MacIsaac'],
	['MacHiel', 'Machiel'],
	['MacIol', 'Maciol'],
	['MacKell', 'Mackell'],
	['MacKlem', 'Macklem'],
	['MacKrell', 'Mackrell'],
	['MacLin', 'Maclin'],
	['MacKey', 'Mackey'],
	['MacKley', 'Mackley'],
	['MacHell', 'Machell'],
	['MacHon', 'Machon'],
])

const MACCEPTIONS_RE = new RegExp(
	String.raw`\b(?:${
		[...MACCEPTIONS.keys()]
			.sort((a, b) => b.length - a.length)
			.map(RegExp.escape)
			.join('|')
	})`,
	'g',
)

export class NameCaser {
	options: NameCaseOptions

	constructor(options?: Partial<NameCaseOptions>) {
		this.options = { ...defaultOptions, ...options }
	}

	convert(input: string): string {
		if (!input) return ''

		const { hebrewNames, spanishNames, romanNumerals, postnominals } = this.options

		let s = input.toLowerCase()
		s = capitalizeInitials(s)
		s = replace(s, /('\w)\b/g, (part) => part.toLowerCase())

		if (mcRegex.test(s)) {
			s = replace(s, /\b(Ma?c)([A-Za-z]+)/g, (_full, prefix: string, rest: string) => {
				return prefix + rest.charAt(0).toUpperCase() + rest.slice(1)
			})

			s = replace(s, MACCEPTIONS_RE, (m) => MACCEPTIONS.get(m) ?? m)
		}

		s = replace(s, /Macmurdo/g, 'MacMurdo')

		s = replace(s, /\bAl(?=\s+\w)/g, 'al')
		s = replace(s, /\bAp\b/g, 'ap')
		if (hebrewNames) {
			s = replace(s, /(?<=\S\s)\bBen(?=\s+\w)/g, 'ben')
			s = replace(s, /(?<=\S\s)\bBat(?=\s+\w)/g, 'bat')
		}
		s = replace(s, /\bDell([ae])\b/g, 'dell$1')
		s = replace(s, /\bD([aeiu])\b/g, 'd$1')
		s = replace(s, /\bDe([lr])\b/g, 'de$1')
		if (!spanishNames) {
			s = replace(s, /\bEl\b/g, 'el')
			s = replace(s, /\bLa\b/g, 'la')
		}
		s = replace(s, /\bL([eo])\b/g, 'l$1')
		s = replace(s, /\bVan(?=\s+\w)/g, 'van')
		s = replace(s, /\bVon\b/g, 'von')

		if (romanNumerals) {
			const romanPattern =
				/\b(?=[IVXLivxl])((?:[Xx]{1,3}|[Xx][Ll]|[Ll][Xx]{0,3})?(?:[Ii]{1,3}|[Ii][VvXx]|[Vv][Ii]{0,3})?)\b/g
			s = replace(s, romanPattern, (_full, roman: string) => roman.toUpperCase())
		}

		if (postnominals) {
			s = replace(s, POST_NOMINAL_INITIAL_RE, (m) => POST_NOMINAL_INITIALS.get(m.toLowerCase()) ?? m)
		}

		return s
	}
}
