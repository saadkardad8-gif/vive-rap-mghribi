export async function up(knex) {
  const table = (name, build) => knex.schema.createTable(name, (t) => { t.charset('utf8mb4'); build(t) })
  const ref = (t, column, target, onDelete = 'CASCADE') => t.integer(column).unsigned().references('id').inTable(target).onDelete(onDelete)
  const now = (t, column) => t.dateTime(column).notNullable().defaultTo(knex.fn.now())

  await table('users', (t) => {
    t.increments('id')
    t.string('username', 24).notNullable().unique()
    t.string('email', 190).notNullable().unique()
    t.string('password_hash', 100).notNullable()
    t.enu('role', ['player', 'admin']).notNullable().defaultTo('player')
    t.boolean('banned').notNullable().defaultTo(false)
    t.integer('xp').unsigned().notNullable().defaultTo(0).index()
    now(t, 'created_at')
  })

  await table('artists', (t) => {
    t.increments('id')
    t.string('slug', 60).notNullable().unique()
    t.string('name', 60).notNullable()
    t.string('city', 60)
    t.integer('born_year')
    t.json('styles').notNullable()
    t.text('bio_ary')
    t.text('bio_fr')
    t.text('bio_en')
    t.string('source_url', 300)
    t.string('image_url', 300)
    t.boolean('featured').notNullable().defaultTo(false)
    now(t, 'created_at')
  })

  await table('tracks', (t) => {
    t.increments('id')
    ref(t, 'artist_id', 'artists').notNullable()
    t.string('title', 120).notNullable()
    t.string('youtube_id', 11).notNullable().unique()
    t.bigInteger('views').unsigned().notNullable().defaultTo(0)
    t.integer('year').notNullable()
  })

  await table('games', (t) => {
    t.increments('id')
    t.string('slug', 40).notNullable().unique()
    t.enu('kind', ['rapper', 'song', 'lyrics', 'clues', 'quiz', 'year', 'views', 'daily']).notNullable()
    t.string('title_ary', 80).notNullable()
    t.string('title_fr', 80).notNullable()
    t.string('title_en', 80).notNullable()
    t.string('desc_ary', 200).notNullable()
    t.string('desc_fr', 200).notNullable()
    t.string('desc_en', 200).notNullable()
    t.integer('questions').notNullable().defaultTo(10)
    t.integer('seconds_easy').notNullable().defaultTo(30)
    t.integer('seconds_medium').notNullable().defaultTo(20)
    t.integer('seconds_hard').notNullable().defaultTo(12)
    t.boolean('enabled').notNullable().defaultTo(true)
    t.integer('sort').notNullable().defaultTo(100)
  })

  await table('questions', (t) => {
    t.increments('id')
    ref(t, 'game_id', 'games').notNullable()
    t.enu('difficulty', ['easy', 'medium', 'hard']).notNullable()
    t.string('prompt_ary', 300).notNullable()
    t.string('prompt_fr', 300).notNullable()
    t.string('prompt_en', 300).notNullable()
    t.json('options').notNullable()
    t.integer('answer_index').notNullable()
    t.boolean('active').notNullable().defaultTo(true)
  })

  await table('challenges', (t) => {
    t.increments('id')
    ref(t, 'game_id', 'games').notNullable()
    t.string('title_ary', 80).notNullable()
    t.string('title_fr', 80).notNullable()
    t.string('title_en', 80).notNullable()
    t.integer('target_correct').notNullable()
    t.enu('difficulty', ['easy', 'medium', 'hard'])
    t.integer('reward_xp').notNullable()
    t.dateTime('starts_at').notNullable()
    t.dateTime('ends_at').notNullable()
    t.boolean('active').notNullable().defaultTo(true)
  })

  await table('game_sessions', (t) => {
    t.uuid('id').primary()
    ref(t, 'user_id', 'users').nullable()
    ref(t, 'game_id', 'games').notNullable()
    ref(t, 'challenge_id', 'challenges', 'SET NULL').nullable()
    t.enu('difficulty', ['easy', 'medium', 'hard']).notNullable()
    t.specificType('questions', 'json').notNullable()
    t.specificType('answers', 'json').notNullable()
    t.integer('position').notNullable().defaultTo(0)
    t.dateTime('asked_at', { precision: 3 })
    t.integer('score').notNullable().defaultTo(0)
    t.integer('correct').notNullable().defaultTo(0)
    t.integer('total').notNullable()
    t.integer('xp_gained').notNullable().defaultTo(0)
    t.string('daily_key', 10)
    now(t, 'started_at')
    t.dateTime('finished_at').index()
    t.unique(['user_id', 'daily_key'])
  })

  await table('challenge_completions', (t) => {
    ref(t, 'user_id', 'users').notNullable()
    ref(t, 'challenge_id', 'challenges').notNullable()
    now(t, 'completed_at')
    t.primary(['user_id', 'challenge_id'])
  })

  await table('user_achievements', (t) => {
    ref(t, 'user_id', 'users').notNullable()
    t.string('code', 40).notNullable()
    now(t, 'earned_at')
    t.primary(['user_id', 'code'])
  })

  await table('posts', (t) => {
    t.increments('id')
    ref(t, 'user_id', 'users').notNullable()
    t.string('body', 500).notNullable()
    t.boolean('hidden').notNullable().defaultTo(false)
    now(t, 'created_at')
  })

  for (const name of ['post_likes', 'post_reports']) {
    await table(name, (t) => {
      ref(t, 'post_id', 'posts').notNullable()
      ref(t, 'user_id', 'users').notNullable()
      now(t, 'created_at')
      t.primary(['post_id', 'user_id'])
    })
  }

  await table('battle_votes', (t) => {
    t.increments('id')
    ref(t, 'artist_id', 'artists').notNullable()
    now(t, 'created_at')
  })

  await table('submissions', (t) => {
    t.increments('id')
    t.string('artist_name', 60).notNullable()
    t.string('youtube_url', 200).notNullable()
    t.string('instagram', 40)
    t.enu('status', ['new', 'accepted', 'rejected']).notNullable().defaultTo('new')
    now(t, 'created_at')
  })

  await table('settings', (t) => {
    t.string('name', 40).primary()
    t.string('value', 300).notNullable()
  })
}

export async function down(knex) {
  for (const name of ['settings', 'submissions', 'battle_votes', 'post_reports', 'post_likes', 'posts', 'user_achievements', 'challenge_completions', 'game_sessions', 'challenges', 'questions', 'games', 'tracks', 'artists', 'users']) {
    await knex.schema.dropTableIfExists(name)
  }
}
