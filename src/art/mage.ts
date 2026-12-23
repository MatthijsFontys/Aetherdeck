import { gradient, radial, star, type RigArt } from './rig'

const LINE = '#3d2747'
const line = (w = 6) => `stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`

const defs = [
  gradient('hat', [[0, '#8d6be0'], [1, '#5b3fae']], 'd'),
  gradient('brim', [[0, '#8a68de'], [1, '#5637a4']]),
  gradient('cape', [[0, '#6b47bd'], [1, '#8457cf']]),
  gradient('robe', [[0, '#48b4c0'], [1, '#2a8199']]),
  gradient('gold', [[0, '#ffe08a'], [1, '#eda52f']]),
  gradient('skin', [[0, '#ffe3c8'], [1, '#ffcfa6']]),
  gradient('hair', [[0, '#7a4a2c'], [1, '#a5683c']]),
  gradient('boot', [[0, '#9a6238'], [1, '#6f4225']]),
  gradient('wood', [[0, '#a8713f'], [1, '#7a4b29']]),
  gradient('iris', [[0, '#2f1a2b'], [0.55, '#5b3023'], [1, '#c07a43']]),
  radial('orb', [[0, '#ffffff'], [0.45, '#bfe6ff'], [1, '#8f7bff']], 'cx="0.38" cy="0.35" r="0.7"'),
  radial('halo', [[0, '#cfe4ff', 0.9], [0.5, '#a9a0ff', 0.35], [1, '#a9a0ff', 0]]),
].join('')

const eye = (cx: number, rx: number) => `
  <ellipse cx="${cx}" cy="226" rx="${rx}" ry="21" fill="url(#iris)" stroke="${LINE}" stroke-width="3"/>
  <path d="M${cx - rx - 4} 214 Q${cx} 196 ${cx + rx + 4} 213" fill="none" ${line(6)}/>
  <circle cx="${cx + 4}" cy="217" r="6" fill="#fff"/>
  <circle cx="${cx - 5}" cy="236" r="3.2" fill="#fff" opacity=".85"/>`

const boot = (x: number) => `
  <path d="M${x} 392 h36 v36 h-36z" fill="#54405f" ${line()}/>
  <path d="M${x - 5} 418 q23 7 46 0 l1 18 c20 2 24 24 12 26 h-56 c-8 0 -9 -8 -7 -16z" fill="url(#boot)" ${line()}/>
  <path d="M${x - 5} 419 q23 8 46 0 l0 9 q-23 8 -46 0z" fill="#c58a52" ${line(4)}/>`

export const mageArt: RigArt = {
  origin: [205, 462],
  defs,
  parts: [
    {
      name: 'cape',
      box: [20, 270, 270, 200],
      pivot: [200, 300],
      svg: `
        <path d="M166 294 C116 318 84 372 40 424 C66 424 76 432 82 450 C104 438 124 440 142 454 C168 442 204 444 262 446 C272 392 264 328 240 294Z" fill="url(#cape)" ${line()}/>
        <path d="M150 326 C130 356 110 396 98 432 M182 330 C170 370 160 410 156 440" fill="none" stroke="#4d3192" stroke-width="5" stroke-linecap="round" opacity=".7"/>
        <path d="M52 420 C72 421 83 428 88 441 C106 431 126 432 144 445 C170 434 204 436 256 438" fill="none" stroke="url(#gold)" stroke-width="7" stroke-linecap="round"/>`,
    },
    { name: 'legBack', box: [130, 380, 90, 90], pivot: [165, 396], svg: boot(146) },
    { name: 'legFront', box: [200, 380, 90, 90], pivot: [238, 396], svg: boot(216) },
    {
      name: 'armBack',
      box: [100, 292, 100, 118],
      pivot: [170, 318],
      svg: `
        <path d="M156 306 C136 326 122 350 116 372 C126 384 142 388 154 384 C166 366 178 346 184 330Z" fill="url(#robe)" ${line()}/>
        <path d="M114 368 C126 382 142 387 156 383 L152 394 C138 398 120 392 110 380Z" fill="url(#gold)" ${line(4)}/>
        <circle cx="131" cy="391" r="14" fill="url(#skin)" ${line(5)}/>`,
    },
    {
      name: 'body',
      box: [128, 276, 160, 168],
      pivot: [205, 420],
      svg: `
        <path d="M166 298 C158 336 148 376 138 412 C158 426 178 418 196 430 C216 418 246 428 276 410 C264 372 254 334 246 298Z" fill="url(#robe)" ${line()}/>
        <path d="M184 300 L172 418 Q186 420 197 428 Q212 418 230 420 L226 300Z" fill="#6a49bd"/>
        <path d="M184 300 L172 418 M226 300 L230 420" stroke="url(#gold)" stroke-width="5"/>
        <path d="M143 404 C160 416 180 408 197 420 C216 408 246 418 270 402" fill="none" stroke="#ffcf66" stroke-width="6"/>
        ${star(201, 397, 8, 'fill="#ffd76e"')}
        <path d="M152 360 Q204 378 260 359 L263 374 Q204 393 149 375Z" fill="url(#boot)" ${line(5)}/>
        <rect x="188" y="360" width="30" height="25" rx="6" fill="url(#gold)" ${line(4)}/>
        <rect x="197" y="368" width="12" height="9" rx="2" fill="#7a4b29"/>
        <path d="M146 326 C146 296 176 280 206 282 C238 280 264 296 266 322 C244 324 228 330 207 348 C188 332 168 326 146 326Z" fill="url(#cape)" ${line()}/>
        <path d="M156 318 C176 319 192 326 207 338 C224 325 240 318 257 315" fill="none" stroke="url(#gold)" stroke-width="5" stroke-linecap="round"/>
        <path d="M207 316 l11 13 -11 15 -11 -15z" fill="#5fe08c" ${line(4)}/>
        <path d="M207 320 l5 8 -5 5z" fill="#d5ffe0"/>`,
    },
    {
      name: 'head',
      box: [100, 120, 220, 190],
      pivot: [208, 292],
      svg: `
        <path d="M118 188 C102 226 108 268 130 288 C134 276 140 272 150 274 C152 284 160 290 170 292 L262 280 C290 262 304 224 294 182Z" fill="#754526" ${line()}/>
        <path d="M134 200 C128 254 164 294 214 294 C266 294 294 256 290 200 C288 160 250 146 212 146 C172 146 138 164 134 200Z" fill="url(#skin)" ${line()}/>
        <path d="M142 248 C156 280 190 292 214 291 C246 291 274 274 284 242 C268 266 240 274 212 274 C184 274 160 266 142 248Z" fill="#f7b98d" opacity=".55"/>
        <ellipse cx="164" cy="255" rx="14" ry="8" fill="#ff9d8a" opacity=".6"/>
        <ellipse cx="270" cy="253" rx="11" ry="8" fill="#ff9d8a" opacity=".6"/>
        <path d="M226 244 q4 3 7 0" fill="none" stroke="#d58a62" stroke-width="4" stroke-linecap="round"/>`,
    },
    {
      name: 'eyes',
      parent: 'head',
      box: [160, 186, 124, 70],
      pivot: [222, 228],
      svg: `${eye(191, 13)}${eye(254, 11)}`,
    },
    {
      name: 'eyesHurt',
      parent: 'head',
      hidden: true,
      box: [160, 186, 124, 70],
      pivot: [222, 228],
      svg: `<path d="M178 212 L204 226 L178 240 M268 212 L243 226 L268 240" fill="none" ${line(8)}/>`,
    },
    {
      name: 'mouth',
      parent: 'head',
      box: [200, 250, 54, 36],
      pivot: [226, 258],
      svg: `<path d="M210 257 Q227 263 243 256 Q242 278 227 279 Q212 278 210 257Z" fill="#9c2f3d" ${line(4)}/><path d="M217 272 Q227 264 237 271 Q234 277 227 277 Q220 277 217 272Z" fill="#ff8f8f"/>`,
    },
    {
      name: 'bangs',
      parent: 'head',
      box: [100, 130, 210, 150],
      pivot: [208, 160],
      svg: `
        <path d="M118 176 C108 212 114 248 134 266 C134 248 142 234 156 222 C160 214 166 206 176 200 C174 208 174 212 170 218 C190 214 206 202 214 186 C222 192 226 200 226 210 C240 202 250 192 254 180 C262 190 274 198 294 212 C300 192 298 168 286 156 L130 152Z" fill="url(#hair)" ${line()}/>
        <path d="M132 186 C128 206 128 222 132 236 M182 178 C176 188 168 194 160 200 M232 176 C233 182 233 188 232 192" fill="none" stroke="#c98a55" stroke-width="5" stroke-linecap="round"/>
        <path d="M170 184 L206 194" stroke="none"/>`,
    },
    {
      name: 'hat',
      parent: 'head',
      box: [30, 20, 350, 190],
      pivot: [206, 170],
      svg: `
        <path d="M46 194 C50 164 124 140 206 134 C290 128 358 132 366 154 C370 176 300 186 214 192 C132 198 60 214 46 194Z" fill="url(#brim)" ${line()}/>
        <path d="M58 194 C90 180 150 172 210 169 C280 165 336 164 358 158 C350 174 290 180 214 186 C140 191 80 202 58 194Z" fill="#432a86" opacity=".75"/>
        <path d="M122 163 C128 116 142 76 176 42 C196 34 214 38 226 52 C248 82 276 116 296 150 C246 168 176 176 122 163Z" fill="url(#hat)" ${line()}/>
        <path d="M206 60 C226 88 246 116 262 142" fill="none" stroke="#a98bf0" stroke-width="8" stroke-linecap="round" opacity=".7"/>
        <path d="M150 108 q14 10 30 6" fill="none" stroke="#47309a" stroke-width="5" stroke-linecap="round"/>
        <path d="M125 140 C176 152 238 146 284 126 L297 150 C246 170 174 176 121 164Z" fill="url(#gold)" ${line(5)}/>
        ${star(168, 156, 21, `fill="#ffdf6b" ${line(5)}`)}`,
    },
    {
      name: 'hatTip',
      parent: 'hat',
      box: [50, 16, 180, 110],
      pivot: [200, 58],
      svg: `
        <path d="M222 48 C196 20 130 20 88 60 C84 66 86 72 92 72 C124 64 146 70 164 92 C184 92 206 80 224 62Z" fill="url(#hat)"/>
        <path d="M224 50 C196 20 130 20 88 60 C84 66 86 72 92 72 C124 64 146 70 160 88" fill="none" ${line()}/>
        <path d="M118 56 C140 42 168 40 190 50" fill="none" stroke="#a98bf0" stroke-width="7" stroke-linecap="round" opacity=".7"/>
        ${star(84, 86, 19, `fill="#ffdf6b" ${line(5)}`)}`,
    },
    {
      name: 'staffArm',
      box: [220, 130, 170, 340],
      pivot: [250, 322],
      svg: `
        <path d="M288 456 C294 410 306 350 318 296 C322 274 318 262 308 250 C292 230 294 196 316 184" fill="none" stroke="${LINE}" stroke-width="22" stroke-linecap="round"/>
        <path d="M316 262 C346 262 368 238 364 204 C362 188 356 176 346 168" fill="none" stroke="${LINE}" stroke-width="20" stroke-linecap="round"/>
        <path d="M288 456 C294 410 306 350 318 296 C322 274 318 262 308 250 C292 230 294 196 316 184" fill="none" stroke="#96613a" stroke-width="11" stroke-linecap="round"/>
        <path d="M316 262 C346 262 368 238 364 204 C362 188 356 176 346 168" fill="none" stroke="#96613a" stroke-width="10" stroke-linecap="round"/>
        <path d="M291 440 C297 400 306 356 315 310 M302 232 C300 214 304 202 312 194" fill="none" stroke="#c48d58" stroke-width="4" stroke-linecap="round"/>
        <path d="M238 304 C262 306 284 318 298 334 C300 350 292 364 280 368 C262 362 244 352 234 340Z" fill="url(#robe)" ${line()}/>
        <path d="M290 326 C304 336 302 360 286 372 L276 366 C286 356 288 344 281 334Z" fill="url(#gold)" ${line(4)}/>
        <path d="M296 336 C308 328 324 334 324 348 C325 362 312 370 300 365 C290 360 288 344 296 336Z" fill="url(#skin)" ${line(5)}/>
        <path d="M304 346 q9 -3 17 0 M303 355 q8 -2 16 0" fill="none" stroke="#c98260" stroke-width="3" stroke-linecap="round"/>`,
    },
    {
      name: 'orb',
      parent: 'staffArm',
      box: [262, 146, 140, 140],
      pivot: [332, 216],
      svg: `
        <circle cx="332" cy="216" r="66" fill="url(#halo)"/>
        <circle cx="332" cy="216" r="23" fill="url(#orb)" ${line(4)}/>
        <ellipse cx="325" cy="207" rx="7" ry="5" fill="#fff"/>`,
    },
  ],
}
