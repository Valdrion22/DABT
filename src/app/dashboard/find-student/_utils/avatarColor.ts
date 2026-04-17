// Deterministic avatar color from any string ID
export function getAvatarColor(id: string): { bg: string; text: string } {
  const PALETTES = [
    { bg: 'bg-blue-100',   text: 'text-blue-800'   },
    { bg: 'bg-teal-100',   text: 'text-teal-800'   },
    { bg: 'bg-purple-100', text: 'text-purple-800' },
    { bg: 'bg-amber-100',  text: 'text-amber-800'  },
    { bg: 'bg-pink-100',   text: 'text-pink-800'   },
    { bg: 'bg-green-100',  text: 'text-green-800'  },
  ]
  const index = id.charCodeAt(0) % PALETTES.length
  return PALETTES[index]
}

export function getInitials(nameAr: string, nameEn?: string): string {
  const name = nameAr || nameEn || '?'
  const parts = name.trim().split(/\s+/)
  
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase()
  }
  
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}
