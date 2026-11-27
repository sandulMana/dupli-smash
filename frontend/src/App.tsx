import { useState } from 'react'

import DuplicateGroup from './components/DuplicateGroup.tsx'
import folderIcon from './assets/folder.png'
import './App.css'

type ScanResult = {
  files_hashed: number
  duplicate_groups: string[][]
  bytes_saved: number
}

declare global {
  interface Window {
    pywebview?: {
      api: {
        choose_and_scan: () => Promise<ScanResult | null>
        smash: (keepers: Record<string, string>) => Promise<{
        moved: number
        skipped: string[]
        moved_bytes:number
      } | null>
      }
      
    }
  }
}

export default function App() {
  const [result, setResult] = useState<ScanResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const [movedBytes, setMovedBytes] = useState<number | null>(null)
  const [smashMessage, setSmashMessage] = useState('')

  const [keepers, setKeepers] = useState<Record<string, string>> ({})

  async function handleScan() {
    const api = window.pywebview?.api
    if (!api) {
      setError('Open Dupli-Smash by running python app.py.')
      return
    }

    setBusy(true)
    setError('')
    try {
      const scan = await api.choose_and_scan()
      if (scan) setResult(scan)
      setSmashMessage('')
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The scan failed.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSmash() {

    const api = window.pywebview?.api
    if (!result || !api || busy) return

    const choices: Record<string, string> = {}
    for (const group of result.duplicate_groups) {
      const groupId = group[0]
      choices[groupId] = keepers[groupId] ?? group[0]
    }

    setBusy(true)
    setError('')

  try {
    const outcome = await api.smash(choices)
    if (!outcome) return
    setMovedBytes(outcome.moved_bytes)
    setSmashMessage(
      `${outcome.moved} file(s) moved to Trash`,
    )
    setResult(null)
    setKeepers({})
  } catch (error) {
    setError(error instanceof Error ? error.message : 'Could not move files.')
  } finally {
    setBusy(false)
  }
  }

  return (
    <main>
      <h1>dupli-smash</h1>
      <button className="main-btn choose-folder-btn" onClick={handleScan} disabled={busy}>
        {busy ? 'Working…' : <img src={folderIcon} width={40} height={40}/>}
      </button>
      <span className='upload-txt'>upload a folder</span>

      {error && <p role="alert">{error}</p>}

      {result && (
        <>
          {result.duplicate_groups.length != 0 && <p className='post-txt'>duplicate bytes found: {result.bytes_saved}</p>}
          {result.duplicate_groups.length === 0 && <p className='post-txt'>no duplicates found</p>}


          <section className="summary-container">
            {result.duplicate_groups.map((group) => {
              const groupId = group[0]
              const keptPath = keepers[groupId] ?? group[0]
            return (
            <DuplicateGroup 
              group={group} 
              keptPath={keepers[groupId] ?? group[0]}
              onKeep={(path) => {
                setKeepers((prev) => ({...prev, [groupId]: path}))
              }}
            />)
            })}

            <button
            type="button"
            className='main-btn' 
            disabled={busy || !result?.duplicate_groups.length}
            onClick={handleSmash}>
            smash!
        </button>
          </section>
          
        </>
      )}


      {smashMessage && (
        <div className='post-smash'>
        <p role="status">{smashMessage}</p>
        {typeof movedBytes === 'number' && (
      <p>{movedBytes.toLocaleString()} bytes of storage saved</p>
    )}
        </div>
      )}
    </main>
  )
}