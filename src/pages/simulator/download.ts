/** Saves text as a file in the browser's downloads. CSV gets a byte-order mark so spreadsheet apps read the em dash in the label correctly. */
export function download(name: string, text: string, type: 'text/csv' | 'application/json'): void {
  const body = type === 'text/csv' ? `﻿${text}` : text
  const url = URL.createObjectURL(new Blob([body], { type: `${type};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
