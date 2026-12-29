# OBSCURA · материалы проекта

[Открыть сайт](https://itsevshem.github.io/WORK/obscura/) · [Портфолио EVSHEM](https://itsevshem.github.io/WORK/)

Интерактивный концепт премиальной фотостудии в Ташкенте. Студия, имена фотографов, характеристики залов, цены и доступные часы вымышлены. Календарь моделирует следующие 60 дней по времени Ташкента. Бронирование и оплата не производятся. Личные данные не запрашиваются. Браузер хранит идентификаторы избранных кадров локально. Сохранить план в PDF можно через системную печать.

## Фотографии залов

Проверены 29 декабря 2026 года. На страницах указана бесплатная [лицензия Unsplash](https://unsplash.com/license). Фотографии оптимизированы в AVIF и хранятся в проекте. Ссылки на авторов также доступны в разделе «Об изображениях» на сайте.

| Зал | Файл | Автор и оригинал |
| --- | --- | --- |
| Loft | `media/loft.avif` | [Gaining Visuals](https://unsplash.com/photos/white-and-black-table-and-chairs-Z7_FbooAOYQ) |
| Forma | `media/white.avif` | [Alexander Dummer](https://unsplash.com/photos/camera-studio-set-up-aS4Duj2j7r4) |
| Noir | `media/noir.avif` | [Arif DALKIRAN](https://unsplash.com/photos/a-lamp-is-set-up-for-a-studio-photoshoot-LYcuJG5LyU8) |

Изображения иллюстрируют типы пространств. Лицензия Unsplash разрешает коммерческое использование фотографий. Права третьих лиц, включая права на узнаваемые лица, произведения и товарные знаки, могут требовать дополнительных разрешений. См. [условия Unsplash](https://unsplash.com/terms). Перед запуском реальной студии замените эти иллюстрации фотографиями её залов.

## Портфолио и свет

Для этого концепта с помощью генеративного ИИ созданы портретные, модные и предметные иллюстрации. Их не следует представлять как реальные клиентские съёмки.

- Портфолио и обложки — `amber.webp`, `silk.webp`, `stone.webp`, `pause.webp`, `gold.webp`, `cut.webp`. Обложка для социальных сетей — `cover.jpg`.
- Световая проба — `soft.webp`, `hard.webp` и `gel.webp`. Ползунок показывает имитацию цветокоррекции с помощью CSS.

## Шрифты и графика

[Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) и [Onest](https://github.com/googlefonts/onest) поставляются локально вместе с [текстом SIL Open Font License 1.1](media/OFL.txt). Знак диафрагмы и пиктограммы выполнены в SVG для проекта.

## Запуск

Статические HTML, CSS и JavaScript без сборки. Для локальной проверки запустите `python3 -m http.server 8000` из корня репозитория и откройте [OBSCURA](http://localhost:8000/obscura/). Тарифы в `studio.js` указаны в тысячах узбекских сумов.
