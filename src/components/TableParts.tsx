import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { TableScrollRegion } from './TableScrollRegion'
import '../styles/table-parts.css'

/** Semantic table for custom columns and headless data engines. */
export const TableRoot = forwardRef<HTMLTableElement, ComponentPropsWithoutRef<'table'>>(function TableRoot(props, ref) {
  return <TableScrollRegion style={{ width: '100%' }} label={props['aria-label'] ?? 'Scroll table horizontally'}>
    <table {...props} ref={ref} data-slot="table" data-forge-part="table" />
  </TableScrollRegion>
})

export const TableHeader = forwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'thead'>>(function TableHeader(props, ref) {
  return <thead {...props} ref={ref} data-slot="table-header" data-forge-part="table-header" />
})

export const TableBody = forwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'tbody'>>(function TableBody(props, ref) {
  return <tbody {...props} ref={ref} data-slot="table-body" data-forge-part="table-body" />
})

export const TableFooter = forwardRef<HTMLTableSectionElement, ComponentPropsWithoutRef<'tfoot'>>(function TableFooter(props, ref) {
  return <tfoot {...props} ref={ref} data-slot="table-footer" data-forge-part="table-footer" />
})

export const TableRow = forwardRef<HTMLTableRowElement, ComponentPropsWithoutRef<'tr'>>(function TableRow(props, ref) {
  return <tr {...props} ref={ref} data-slot="table-row" data-forge-part="table-row" />
})

export const TableHead = forwardRef<HTMLTableCellElement, ComponentPropsWithoutRef<'th'>>(function TableHead(props, ref) {
  return <th {...props} ref={ref} data-slot="table-head" data-forge-part="table-head" />
})

export const TableCell = forwardRef<HTMLTableCellElement, ComponentPropsWithoutRef<'td'>>(function TableCell(props, ref) {
  return <td {...props} ref={ref} data-slot="table-cell" data-forge-part="table-cell" />
})

export const TableCaption = forwardRef<HTMLTableCaptionElement, ComponentPropsWithoutRef<'caption'>>(function TableCaption(props, ref) {
  return <caption {...props} ref={ref} data-slot="table-caption" data-forge-part="table-caption" />
})
