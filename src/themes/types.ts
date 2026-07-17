import type { CharacterSheet } from '../api/model'

/** Every gallery theme renders a full character sheet from this one prop. */
export interface ThemeProps {
  sheet: CharacterSheet
}
