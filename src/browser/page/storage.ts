// What the browser keeps for the player: the game's files, and saved games.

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

export async function Store(name: 'files' | 'games', mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const open = indexedDB.open('red-alert-ts', 2)
  open.onupgradeneeded = () => {
    for (const store of ['files', 'games']) if (!open.result.objectStoreNames.contains(store)) open.result.createObjectStore(store)
  }
  const database = await Finished(open)
  // Without this the browser may throw everything away when the disk fills up.
  if (mode === 'readwrite') void navigator.storage?.persist?.()
  const store = database.transaction(name, mode).objectStore(name)
  database.close() // When the transaction is over. A tab that kept it open would lock out a page that comes with another version of the database.
  return store
}
