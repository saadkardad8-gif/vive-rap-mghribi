import { MotionConfig, motion } from 'framer-motion'
import { Component, Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import { ErrorState, Loader } from './components/ui.jsx'
import Games, { Challenges } from './pages/Games.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import { STATIC } from './lib/paths.js'

// les pages secondaires ne se chargent qu'à la visite
const ArtistDetail = lazy(() => import('./pages/ArtistDetail.jsx'))
const Artists = lazy(() => import('./pages/Artists.jsx'))
const Auth = lazy(() => import('./pages/Auth.jsx'))
const Battle = lazy(() => import('./pages/Battle.jsx'))
const Community = lazy(() => import('./pages/Community.jsx'))
const GetFeatured = lazy(() => import('./pages/GetFeatured.jsx'))
const Leaderboard = lazy(() => import('./pages/Leaderboard.jsx'))
const Session = lazy(() => import('./pages/Session.jsx'))
const Setup = lazy(() => import('./pages/Setup.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const PublicProfile = lazy(() => import('./pages/Profile.jsx').then((m) => ({ default: m.PublicProfile })))
const Admin = lazy(() => import('./pages/admin/Admin.jsx'))

// Une erreur d'affichage ne doit pas laisser une page blanche
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <ErrorState error={{}} onRetry={() => window.location.reload()} /> : this.props.children
  }
}

export default function App() {
  const { pathname } = useLocation()
  // accolades obligatoires : Chrome renvoie une promesse que React prendrait pour un nettoyage
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  const section = pathname.split('/')[1]

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <motion.main id="main" key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="min-h-[70vh]">
        <Boundary key={section}>
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/games" element={<Games />} />
              <Route path="/play/:slug" element={<Setup />} />
              <Route path="/daily" element={<Setup />} />
              <Route path="/session/:id" element={<Session />} />
              <Route path="/battle" element={<Battle />} />
              <Route path="/artists" element={<Artists />} />
              <Route path="/artists/:slug" element={<ArtistDetail />} />
              {!STATIC && (
                <>
                  <Route path="/challenges" element={<Challenges />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/community" element={<Community />} />
                  <Route path="/login" element={<Auth mode="login" />} />
                  <Route path="/register" element={<Auth mode="register" />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/players/:username" element={<PublicProfile />} />
                  <Route path="/get-featured" element={<GetFeatured />} />
                  <Route path="/admin/:section?" element={<Admin />} />
                </>
              )}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Boundary>
      </motion.main>
      <Footer />
    </MotionConfig>
  )
}
