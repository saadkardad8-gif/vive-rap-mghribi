// Table + formulaire génériques : chaque rubrique décrit ses colonnes et ses champs
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Dialog, Empty, Field, FormError, Resource } from '../../components/ui.jsx'
import { api } from '../../lib/api.js'
import { useI18n } from '../../lib/i18n.jsx'
import { useFetch } from '../../lib/useFetch.js'

function Control({ field, value, onChange }) {
  const { name, label, type = 'text', options, required = true, ...rest } = field
  const wide = ['textarea', 'checks'].includes(type) ? 'sm:col-span-2' : ''

  if (type === 'checkbox') {
    return (
      <label className="flex items-center gap-2 self-end py-2.5">
        <input type="checkbox" className="size-5 accent-atlas" checked={value} onChange={(e) => onChange(e.target.checked)} /> {label}
      </label>
    )
  }
  if (type === 'checks') {
    return (
      <fieldset className={wide}>
        <legend className="label">{label}</legend>
        <div className="flex flex-wrap gap-2">
          {options.map(([v, text]) => (
            <button key={v} type="button" className="chip" aria-pressed={value.includes(v)} onClick={() => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])}>{text}</button>
          ))}
        </div>
      </fieldset>
    )
  }
  if (type === 'select') {
    return (
      <label className="block">
        <span className="label">{label}</span>
        <select className="input" value={value} required={required} onChange={(e) => onChange(e.target.value)}>
          {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
        </select>
      </label>
    )
  }
  return (
    <Field {...rest} className={wide} label={label} required={required} value={value} dir="auto"
      {...(type === 'textarea' ? { as: 'textarea', rows: rest.rows ?? 3 } : { type })} onChange={(e) => onChange(e.target.value)} />
  )
}

function Form({ fields, initial, onSave, onClose }) {
  const { t } = useI18n()
  const [values, setValues] = useState(initial)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSave(values)
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => <Control key={f.name} field={f} value={values[f.name]} onChange={(v) => setValues((old) => ({ ...old, [f.name]: v }))} />)}
      <div className="space-y-3 sm:col-span-2">
        <FormError error={error} />
        {error?.fields && <p className="text-sm text-atlas-bright" dir="ltr">{Object.keys(error.fields).join(', ')}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={onClose}>{t('common.cancel')}</button>
          <button className="btn-red" disabled={busy}>{t('common.save')}</button>
        </div>
      </div>
    </form>
  )
}

export default function Crud({ endpoint, columns, fields, toForm, fromForm, searchText, canDelete = () => true, toolbar, filter }) {
  const { t } = useI18n()
  const resource = useFetch(endpoint)
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState(null)

  const save = async (values) => {
    const body = fromForm(values)
    await api(editing.id ? `${endpoint}/${editing.id}` : endpoint, { method: editing.id ? 'PUT' : 'POST', body })
    setEditing(null)
    resource.reload()
  }
  const remove = async (item) => {
    if (!window.confirm(t('common.confirmDelete'))) return
    setError(null)
    try {
      await api(`${endpoint}/${item.id}`, { method: 'DELETE' })
      resource.reload()
    } catch (err) {
      setError(err)
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {searchText && <input type="search" className="input max-w-xs" aria-label={t('common.search')} placeholder={t('common.search')} value={search} onChange={(e) => setSearch(e.target.value)} />}
        {toolbar}
        <button type="button" className="btn-red ms-auto" onClick={() => setEditing({})}><Plus size={17} /> {t('common.add')}</button>
      </div>
      <FormError error={error} />
      <Resource resource={resource}>
        {({ items }) => {
          const needle = search.trim().toLowerCase()
          const rows = items.filter((i) => (!needle || searchText(i).toLowerCase().includes(needle)) && (!filter || filter(i)))
          if (!rows.length) return <Empty>{t('admin.empty')}</Empty>
          return (
            <div className="panel overflow-x-auto">
              <table className="w-full min-w-[36rem] text-sm">
                <thead className="text-smoke">
                  <tr className="border-b border-line">
                    {columns.map(([label]) => <th key={label} className="px-4 py-3 text-start font-normal">{label}</th>)}
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item) => (
                    <tr key={item.id} className="border-b border-line last:border-0">
                      {columns.map(([label, value]) => <td key={label} className="max-w-md px-4 py-2.5" dir="auto">{value(item)}</td>)}
                      <td className="whitespace-nowrap px-4 py-2.5 text-end">
                        <button type="button" className="rounded-full p-2 hover:bg-ash" onClick={() => setEditing(item)} aria-label={t('common.edit')}><Pencil size={16} /></button>
                        {canDelete(item) && <button type="button" className="rounded-full p-2 hover:bg-atlas/30" onClick={() => remove(item)} aria-label={t('common.delete')}><Trash2 size={16} /></button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }}
      </Resource>
      {editing && (
        <Dialog title={editing.id ? t('common.edit') : t('common.add')} onClose={() => setEditing(null)}>
          <Form fields={fields} initial={toForm(editing.id ? editing : null)} onSave={save} onClose={() => setEditing(null)} />
        </Dialog>
      )}
    </>
  )
}
