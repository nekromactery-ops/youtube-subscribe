# Ты — Кинг Вон, и это вся твоя жизнь

Длинный мультфильм (около 10 минут, 1920×1080, 24 к/с) от второго лица: детство без отца, Парквей-Гарденс (О-Блок), тюрьма, суд, рэп, клип «Broke Opps», 100 000 долларов друзьям, последняя ночь и то, что осталось после.

Картинка, текст, музыка и персонажи свои. Из чужого в ролике нет ничего: ни кадров клипов, ни строчек песен, ни настоящих обложек, ни логотипов. Обложки альбомов и сцена съёмки клипа нарисованы заново и на настоящие не похожи. Голоса синтезированы, голос самого Вона не имитируется.

## Что правда, а что придумано

Даты, места, возраст, обвинения и решения суда взяты из открытых источников (список ниже). Придуманы реплики героев, их внешность, обстановка и мелкие детали сцен.

- О том, что не доказано в суде, в тексте так и сказано («по версии прокуроров»).
- Человек, которого обвиняли в стрельбе 6 ноября 2020 года, в ролике не назван: дело закрыли в 2023 году.
- Дети Вона не названы и не показаны как реальные люди.

## Файлы

| Файл | Что внутри |
| --- | --- |
| `script.js` | сценарий: сцены, реплики, паузы, музыка |
| `stage1.js` … `stage4.js` | режиссура: детство и двор; тюрьма и суд; музыка и клип; деньги, война, финал |
| `cast.js`, `toon.js`, `hair.js` | герои, их рисовка, причёски |
| `sets.js`, `props.js`, `kit.js`, `decor.js` | места действия, предметы, частые приёмы |
| `shader/fx.c`, `light.js` | шейдеры и свет для каждого места |
| `engine.js`, `render.js` | сборка кадра, счётчик возраста, субтитры, рендер |
| `voice/` | реплики с ударениями, образцы голосов, озвучка |
| `timeline.py`, `audio.py`, `srt.py` | тайминги, музыка, бит и эффекты, файл субтитров |
| `thumbnail.js` | обложка, `V=1` и `V=2` — два варианта надписи |
| `thumbnail_oblock.js`, `oblock_bg.js` | обложки с цепью O BLOCK: `W=3` — «Самый опасный в Чикаго» на фоне О-Блока, `W=2` — «Убивал за свой район», `W=1` — «Рэпер убийца»; для `W=1` и `W=2`: `Q=1` со знаком вопроса, `Q=0` без него |

## Сборка

```bash
npm i
export MODEL_RU=/путь/qwen3-tts-ru-stress WHISPER=/путь/faster-whisper-small
./build.sh                 # NOVOICE=1 ./build.sh, если озвучка уже есть в build/voice
```

Нужны `gcc` и заголовки Node (для шейдеров), `ffmpeg`, `fluidsynth` с `FluidR3_GM.sf2` и Python с `qwen-tts`, `faster-whisper`, `soundfile`, `scipy`, `mido`. Готовый `out/ty_king_von.mp4` в git не хранится.

Проверить сцены без полного рендера: `node render.js sheet open1,title лист.jpg 2`.

Чтобы поменять реплику, исправьте её в `script.js`, запустите `node script.js` (обновит `voice/lines.json`), удалите её файл из `build/voice` и запустите `build.sh`. Апостроф после гласной ставит ударение.

## Источники

- Биография, альбомы, места в чартах: [King Von](https://en.wikipedia.org/wiki/King_Von), [Levon James](https://en.wikipedia.org/wiki/Levon_James), [Crazy Story](https://en.wikipedia.org/wiki/Crazy_Story), [Parkway Garden Homes](https://en.wikipedia.org/wiki/Parkway_Garden_Homes)
- Интервью с Воном: [Billboard](https://www.billboard.com/music/rb-hip-hop/king-von-levon-james-interview-9328126/), [XXL](https://www.xxlmag.com/king-von-interview/), [DJBooth](https://djbooth.net/features/2020-12-21-king-von-interview-audiomack/)
- Дело 2014 года: [DNAinfo](https://www.dnainfo.com/chicago/20140724/englewood/second-man-charged-murder-of-malcolm-stuckey/), [Homicide Watch Chicago](http://chicago.homicidewatch.org/category/victims/malcolm-stuckey/index.html), [Court Docket](https://courtdocket.org/malcolm-stuckey-case-englewood-shooting-acquittals-and-appeal/)
- Клип «Broke Opps»: [HotNewHipHop](https://www.hotnewhiphop.com/254647-king-von-reps-chicago-in-broke-opps-visual-new-video)
- Друзья, деньги, характер: [Revolt](https://www.revolt.tv/article/2020-11-09/66363/remembering-king-von), [Bleu](https://bleumag.com/cover-story/in-memoriam-king-von/), [Chicago Sun-Times](https://chicago.suntimes.com/2020/11/13/21561328/king-von-atlanta-chicago-gang-ties-black-disciples-oblock-o-block)
- Дело FBG Duck: [Yahoo](https://www.yahoo.com/entertainment/o-block-gang-members-convicted-204700628.html), [HotNewHipHop](https://www.hotnewhiphop.com/753922-fbg-duck-murder-6-o-block-members-found-guilty)
- Ночь 6 ноября 2020 года и закрытое дело: [AJC](https://www.ajc.com/news/2-more-arrests-made-in-atlanta-shootout-that-killed-rapper-king-von/HOHCSDXBORDR3NYS2NOMR57ZEA/), [Yahoo](https://www.yahoo.com/entertainment/king-von-murder-charges-dropped-192510298.html)
- Мурал и альбом 2022 года: [Fox 32](https://www.fox32chicago.com/news/king-von-mural-draws-critics-chicago-residents-to-vote-on-its-future), [Revolt](https://www.revolt.tv/article/2022-03-13/157087/king-vons-what-it-means-to-be-king-debuts-at-no-2-on-billboard-200)
