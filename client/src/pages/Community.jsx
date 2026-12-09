import { useState } from 'react'
import { Composer, PostList } from '../components/Posts.jsx'
import { PageHead, Resource, Seo } from '../components/ui.jsx'
import { useI18n } from '../lib/i18n.jsx'
import { useFetch } from '../lib/useFetch.js'

export default function Community() {
  const { t } = useI18n()
  const [page, setPage] = useState(1)
  const posts = useFetch(`/posts?page=${page}`)

  return (
    <>
      <Seo title={t('community.title')} description={t('community.lead')} />
      <PageHead title={t('community.title')} lead={t('community.lead')} />
      <div className="wrap max-w-2xl space-y-6 pt-8">
        <Composer onPosted={() => { setPage(1); posts.reload() }} />
        <Resource resource={posts}>
          {(data) => (
            <>
              <PostList posts={data.posts} onChange={posts.reload} />
              <div className="flex justify-center gap-3">
                {page > 1 && <button type="button" className="btn-ghost" onClick={() => setPage(page - 1)}>{page - 1}</button>}
                {data.more && <button type="button" className="btn-ghost" onClick={() => setPage(page + 1)}>{t('common.more')}</button>}
              </div>
            </>
          )}
        </Resource>
      </div>
    </>
  )
}
