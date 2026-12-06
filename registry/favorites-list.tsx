'use client'

import { Dismiss16Regular } from '@fluentui/react-icons'
import { HStack, Button, Empty, EmptyHeader, EmptyTitle, Text, Tooltip, VStack } from 'wss3-forge'

export interface FavoritesListProps {
  favorites: readonly { id: string; label: string; href?: string }[]
  onOpen?: (id: string) => void
  onRemove?: (id: string) => void
}

export function FavoritesList({ favorites, onOpen, onRemove }: FavoritesListProps) {
  if (!favorites.length) return <Empty><EmptyHeader><EmptyTitle>No favorites yet</EmptyTitle></EmptyHeader></Empty>
  return <nav aria-label="Favorites"><VStack gap="xs">
    {favorites.map(favorite => {
      const open = onOpen ? () => onOpen(favorite.id) : undefined
      return <HStack key={favorite.id} gap="sm" justify="between" align="center">
        {favorite.href ? <Button href={favorite.href} variant="ghost" size="sm" onClick={open}>{favorite.label}</Button>
          : open ? <Button type="button" variant="ghost" size="sm" onClick={open}>{favorite.label}</Button>
            : <Text>{favorite.label}</Text>}
        {onRemove && <Tooltip content={'Remove ' + favorite.label + ' from favorites'}><Button variant="ghost"
          size="icon-sm" onClick={() => onRemove(favorite.id)} aria-label={'Remove ' + favorite.label + ' from favorites'}
          icon={<Dismiss16Regular aria-hidden="true" />} /></Tooltip>}
      </HStack>
    })}
  </VStack></nav>
}
