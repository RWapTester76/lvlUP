# DATA SCHEMA v2

## Exercise
`id`, `name`, `category`, `method`, `description`, `muscles[]`, `level`, `metrics[]`, `technique`, `precautions`, `evidence`, `origin`, `equipment[]`, `movement_pattern`, `load_type`, `laterality`, `status`, `sources[]`.

Поля могут отсутствовать у старых карточек v1; UI должен использовать безопасные значения по умолчанию. Неизвестные данные не заполнять догадками.

## Session
`id`, `date`, `name`, `exerciseName`, `duration`, `weight`, `reps`, `sets`, `notes`.

## Research source
`id`, `title`, `organization`, `year`, `doi?`, `url`, `scope`.

## Backup
`product`, `schemaVersion`, `exportedAt`, `sessions[]`, `custom[]`, `notes[]`, `xp`, `settings`.

\n## Backup safety (v1)
Формат резервной копии остаётся `schemaVersion: 1` для совместимости с 0.2.0. Перед импортом проверяются типы основных коллекций и настроек. При ошибке записи выполняется попытка восстановления состояния, существовавшего до импорта. Пользователю всё равно рекомендуется экспортировать копию перед крупными изменениями.
