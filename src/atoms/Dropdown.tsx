import Box from '@mui/material/Box'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Paper from '@mui/material/Paper'
import Popper from '@mui/material/Popper'
import type { SxProps, Theme } from '@mui/material/styles'
import { CaretDownIcon, CaretUpIcon } from '@phosphor-icons/react'
import { useId, useState, type KeyboardEvent } from 'react'
import { offsetLayer } from '../theme/offsetLayer'
import { Button } from './Button'

type DropdownProps<Value extends string> = {
  label: string
  options: { value: Value; label: string }[]
  onSelect: (value: Value) => void
}

const overlapBorder = [{ name: 'offset', options: { offset: [0, -2] } }]

export function Dropdown<Value extends string>({ label, options, onSelect }: DropdownProps<Value>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const buttonId = useId()
  const menuId = useId()
  const open = !!anchor

  function closeAndRefocus() {
    anchor?.focus()
    setAnchor(null)
  }

  function handleSelect(value: Value) {
    closeAndRefocus()
    onSelect(value)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' || event.key === 'Tab') closeAndRefocus()
  }

  return (
    <ClickAwayListener onClickAway={() => setAnchor(null)}>
      <Box sx={styles.dropdown}>
        <Button
          id={buttonId}
          color="secondary"
          endIcon={open ? <CaretUpIcon /> : <CaretDownIcon />}
          onClick={(event) => setAnchor(open ? null : event.currentTarget)}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
        >
          {label}
        </Button>
        <Popper open={open} anchorEl={anchor} placement="bottom-start" modifiers={overlapBorder} sx={styles.popper}>
          <Paper elevation={0} sx={styles.list} style={{ minWidth: anchor?.offsetWidth }}>
            <MenuList id={menuId} aria-labelledby={buttonId} autoFocusItem disablePadding onKeyDown={handleKeyDown}>
              {options.map((option) => (
                <MenuItem key={option.value} sx={styles.option} onClick={() => handleSelect(option.value)}>
                  {option.label}
                </MenuItem>
              ))}
            </MenuList>
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  )
}

const styles = {
  dropdown: { width: 'fit-content' },
  popper: { zIndex: 'modal' },
  list: {
    boxSizing: 'border-box',
    border: 2,
    borderColor: 'black.main',
    borderRadius: 0,
    boxShadow: offsetLayer,
    bgcolor: 'white.main',
    color: 'black.main',
  },
  option: { px: 2.5 },
} satisfies Record<string, SxProps<Theme>>
