import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import * as Aria from 'react-aria-components/Table'
import { TableScrollRegion } from '../components/TableScrollRegion'
import { styledPart } from './styledPart'
import '../styles/table-parts.css'

export const Table: typeof Aria.Table = forwardRef<HTMLTableElement | HTMLDivElement, ComponentPropsWithoutRef<typeof Aria.Table>>(
  function Table(props, ref) {
    return <TableScrollRegion style={{ width: '100%' }} label={props['aria-label'] ?? 'Scroll table horizontally'}>
      <Aria.Table {...props} ref={ref} data-slot="table" data-forge-part="table" />
    </TableScrollRegion>
  }
)
export { Table as TableRoot }
export const TableHeader: typeof Aria.TableHeader = styledPart(Aria.TableHeader, 'table-header', {}, { 'data-slot': 'table-header' })
export const TableBody: typeof Aria.TableBody = styledPart(Aria.TableBody, 'table-body', {}, { 'data-slot': 'table-body' })
export const TableFooter: typeof Aria.TableFooter = styledPart(Aria.TableFooter, 'table-footer', {}, { 'data-slot': 'table-footer' })
export const TableHead: typeof Aria.Column = styledPart(Aria.Column, 'table-head', {}, { 'data-slot': 'table-head' })
export const TableRow: typeof Aria.Row = styledPart(Aria.Row, 'table-row', {}, { 'data-slot': 'table-row' })
export const TableCell: typeof Aria.Cell = styledPart(Aria.Cell, 'table-cell', {}, { 'data-slot': 'table-cell' })
/** Place the caption next to the grid inside a figure, and link its id with aria-labelledby. */
export const TableCaption = forwardRef<HTMLElement, ComponentPropsWithoutRef<'figcaption'>>(function TableCaption(props, ref) {
  return <figcaption {...props} ref={ref} data-slot="table-caption" data-forge-part="table-caption" />
})
