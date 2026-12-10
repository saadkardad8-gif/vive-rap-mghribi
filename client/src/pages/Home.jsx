import { motion } from 'framer-motion'
import { Flame, Play, Shuffle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Gallery from '../components/Gallery.jsx'
import Marquee from '../components/Marquee.jsx'
import { ArtistCard, ChallengeCard, GameCard } from '../components/cards.jsx'
import LeaderTable from '../components/LeaderTable.jsx'
import { PostList } from '../components/Posts.jsx'
import Teaser from '../components/Teaser.jsx'
import { Empty, Resource, SectionHead, Seo } from '../components/ui.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'
import { STATIC, asset } from '../lib/paths.js'

const rise = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }

export default function Home() {
  const { t, number } = useI18n()
  const home = useFetch('/home')
  const navigate = useNavigate()

  const surprise = () => {
    const games = home.data?.popular ?? []
    navigate(games.length ? `/play/${games[Math.floor(Math.random() * games.length)].slug}` : '/games')
  }

  return (
    <>
      <Seo description={t(STATIC ? 'static.lead' : 'home.lead')} />
      <section className="zellige relative overflow-hidden border-b border-line">
        <div className="wrap grid items-center gap-12 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-20">
          <motion.div initial="hidden" animate="show" transition={{ staggerChildren: 0.1 }} className="relative z-10">
            <motion.h1 variants={rise} className="text-5xl leading-[1.15] sm:text-7xl rtl:leading-[1.35]">{t('home.title')}</motion.h1>
            <motion.p variants={rise} className="mt-5 max-w-lg text-lg text-smoke">{t(STATIC ? 'static.lead' : 'home.lead')}</motion.p>
            <motion.div variants={rise} className="mt-8 flex flex-wrap gap-3">
              <Link to="/games" className="btn-red !px-8 !py-3.5 text-lg"><Play size={20} className="fill-current rtl:-scale-x-100" /> {t('home.play')}</Link>
              <button type="button" className="btn-ghost !py-3.5" onClick={surprise}><Shuffle size={18} /> {t('home.surprise')}</button>
            </motion.div>
            {home.data && <motion.p variants={rise} className="mt-6 text-sm text-smoke">{t('home.counts', { artists: number(home.data.counts.artists), tracks: number(home.data.counts.tracks) })}</motion.p>}
          </motion.div>

          <div className="relative">
            <div aria-hidden="true" className="vinyl spin absolute -top-16 end-[-9rem] size-[26rem] rounded-full sm:size-[30rem]">
              <img src={asset('/favicon.svg')} alt="" className="absolute inset-[34%] size-[32%]" />
            </div>
            <motion.img initial={{ opacity: 0, y: 30, rotate: 3 }} animate={{ opacity: 1, y: 0, rotate: 1.5 }} transition={{ delay: 0.2, duration: 0.7, ease: 'easeOut' }}
              src={asset('/hero.jpg')} alt="Vive Rap Mghribi" width="1402" height="1122"
              className="relative z-10 mx-auto h-auto w-full max-w-[600px] rounded-3xl border border-atlas/60 shadow-[0_30px_90px_-20px_rgb(193_39_45/0.65)]" />
          </div>
        </div>
      </section>
      <Marquee />

      <Resource resource={home}>
        {(data) => (
          <div className="wrap space-y-20 pt-16">
            <section>
              <SectionHead title={t('home.featured')}><Link className="link" to="/artists">{t('home.allArtists')}</Link></SectionHead>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {data.featured.slice(0, 5).map((a, i) => <div key={a.slug} className={i === 4 ? 'hidden lg:block' : ''}><ArtistCard artist={a} /></div>)}
              </div>
            </section>

            <Gallery />

            <section>
              <SectionHead title={t('home.popular')}><Link className="link" to="/games">{t('home.allGames')}</Link></SectionHead>
              <div className="grid gap-4 pt-3 sm:grid-cols-2 lg:grid-cols-4">
                {data.popular.map((g, i) => <GameCard key={g.id} game={g} rank={i + 1} />)}
              </div>
            </section>

            <div className="grid items-stretch gap-6 lg:grid-cols-2">
              <div className="flex [&>div]:max-w-none"><Teaser /></div>
              <section className="zellige flex flex-col items-start justify-center gap-6 rounded-3xl bg-atlas p-7 sm:p-10">
                <div>
                  <h2 className="flex items-center gap-2.5 text-2xl sm:text-3xl"><Flame /> {t('home.dailyTitle')}</h2>
                  <p className="mt-2 text-white/90">{t(STATIC ? 'static.daily' : 'home.dailyText')}</p>
                </div>
                <Link to="/daily" className="btn-light !px-7 !py-3">{t('home.dailyGo')}</Link>
              </section>
            </div>

            {!STATIC && (
              <>
                <section>
                  <SectionHead title={t('home.challenges')}><Link className="link" to="/challenges">{t('home.allChallenges')}</Link></SectionHead>
                  {data.challenges.length ? (
                    <div className="grid gap-4 md:grid-cols-3">{data.challenges.map((c) => <ChallengeCard key={c.id} challenge={c} />)}</div>
                  ) : <Empty>{t('challenges.empty')}</Empty>}
                </section>

                <div className="grid gap-12 lg:grid-cols-2">
                  <section>
                    <SectionHead title={t('home.leaderboard')}><Link className="link" to="/leaderboard">{t('home.allLeaderboard')}</Link></SectionHead>
                    <LeaderTable players={data.leaderboard} />
                  </section>
                  <section>
                    <SectionHead title={t('home.community')}><Link className="link" to="/community">{t('home.allCommunity')}</Link></SectionHead>
                    <PostList posts={data.posts} onChange={home.reload} />
                  </section>
                </div>
              </>
            )}
          </div>
        )}
      </Resource>
    </>
  )
}
