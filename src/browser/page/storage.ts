// What the browser keeps for the player: the game's files, and saved games.

type StoreName = 'files' | 'games'

export const Finished = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

/** A request to write succeeds before anything is written. Only the end of its transaction says that the browser had room for it. */
export const Written = ({ transaction }: IDBObjectStore): Promise<void> =>
  new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error)
  })

let database: IDBDatabase | null = null

async function Open(): Promise<IDBDatabase> {
  if (database !== null) return database
  const open = indexedDB.open('red-alert-ts', 2)
  open.onupgradeneeded = () => {
    for (const store of ['files', 'games']) if (!open.result.objectStoreNames.contains(store)) open.result.createObjectStore(store)
  }
  const opened = await Finished(open)
  opened.onclose = () => void (database = null)
  // Another tab has come with a newer version of the page, and would wait for this one.
  opened.onversionchange = () => {
    opened.close()
    database = null
  }
  return (database = opened)
}

export async function Store(name: StoreName, mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const opened = await Open()
  // Without this the browser may throw everything away when the disk fills up.
  if (mode === 'readwrite') void navigator.storage?.persist?.()
  return opened.transaction(name, mode).objectStore(name)
}

/** The same without waiting, for a page that is about to go away. */
export const Store_Now = (name: StoreName): IDBObjectStore | undefined => database?.transaction(name, 'readwrite').objectStore(name)
