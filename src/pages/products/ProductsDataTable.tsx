import { MoreHorizontal } from 'lucide-react'
import { cn } from '../../lib/cn'
import { certPillCn } from '../../lib/certColours'
import { StatusBadge } from '../../components/ui/StatusBadge'
import type { CatalogProduct } from '../../data/productsCatalog'
import {
  ProductNameCell,
  RowActionButton,
  SupplierPopover,
  completenessBar,
  deadlineCell,
  productsTableTd,
  productsTableTh,
} from './ProductsViewBits'

type Props = {
  rows: CatalogProduct[]
  selected: Set<string>
  allSelectedOnPage: boolean
  onTogglePageSelect: () => void
  onToggleRow: (id: string) => void
  onRowClick: (sku: string) => void
  onRowAction: (product: CatalogProduct, e: React.MouseEvent) => void
  menuId: string | null
  onMenuToggle: (id: string) => void
  onMenuAction: (action: 'Edit' | 'Duplicate' | 'Delete' | 'Export', product: CatalogProduct) => void
}

export function ProductsDataTable({
  rows,
  selected,
  allSelectedOnPage,
  onTogglePageSelect,
  onToggleRow,
  onRowClick,
  onRowAction,
  menuId,
  onMenuToggle,
  onMenuAction,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] border-collapse">
        <thead>
          <tr className="border-b border-gdcn-border bg-neutral-50/80">
            <th className={cn(productsTableTh, 'w-10 pl-4')}>
              <input
                type="checkbox"
                checked={allSelectedOnPage}
                onChange={onTogglePageSelect}
                className="h-3.5 w-3.5 rounded border-neutral-300 text-gdcn-blue"
                aria-label="Select all on page"
              />
            </th>
            <th className={productsTableTh}>Product</th>
            <th className={cn(productsTableTh, 'w-16')}>Cert</th>
            <th className={cn(productsTableTh, 'w-20')}>Suppliers</th>
            <th className={cn(productsTableTh, 'w-[128px]')}>TC completeness</th>
            <th className={cn(productsTableTh, 'w-24')}>Deadline</th>
            <th className={cn(productsTableTh, 'w-[132px]')}>Status</th>
            <th className={cn(productsTableTh, 'w-[140px]')}>Action</th>
            <th className={cn(productsTableTh, 'w-10 pr-3')} />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isSelected = selected.has(r.id)
            return (
              <tr
                key={r.id}
                onClick={() => onRowClick(r.sku)}
                className={cn(
                  'group cursor-pointer border-b border-gdcn-border/70 text-[13px] transition last:border-b-0',
                  isSelected ? 'bg-blue-50/40' : 'hover:bg-neutral-50/90',
                )}
              >
                <td className={cn(productsTableTd, 'pl-4')}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => onToggleRow(r.id)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 text-gdcn-blue"
                  />
                </td>
                <td className={productsTableTd}>
                  <ProductNameCell product={r} />
                </td>
                <td className={productsTableTd}>
                  <span className={certPillCn(r.cert)}>{r.cert}</span>
                </td>
                <td className={productsTableTd}>
                  <SupplierPopover count={r.suppliers} names={r.supplierNames} />
                </td>
                <td className={productsTableTd}>{completenessBar(r.completeness, true)}</td>
                <td className={productsTableTd}>{deadlineCell(r)}</td>
                <td className={productsTableTd}>
                  <StatusBadge variant="tc" status={r.status} />
                </td>
                <td className={productsTableTd}>
                  <RowActionButton status={r.status} onClick={(e) => onRowAction(r, e)} />
                </td>
                <td className={cn(productsTableTd, 'relative pr-3')}>
                  <div data-gdcn-row-menu="true" className="relative flex justify-end">
                    <button
                      type="button"
                      className={cn(
                        'grid h-7 w-7 place-items-center rounded-md text-gdcn-muted opacity-0 transition group-hover:opacity-100',
                        menuId === r.id && 'bg-neutral-100 opacity-100',
                        'hover:bg-neutral-100 hover:text-gdcn-heading',
                      )}
                      onClick={(e) => {
                        e.stopPropagation()
                        onMenuToggle(r.id)
                      }}
                      aria-label="More actions"
                    >
                      <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                    {menuId === r.id ? (
                      <div className="absolute right-0 top-8 z-30 w-36 rounded-md border border-gdcn-border bg-white py-1 shadow-[0_8px_24px_rgba(15,23,42,0.12)]">
                        {(['Edit', 'Duplicate', 'Delete', 'Export'] as const).map((act) => (
                          <button
                            key={act}
                            type="button"
                            className="flex w-full px-3 py-1.5 text-left text-[12px] text-gdcn-heading hover:bg-neutral-50"
                            onClick={(e) => {
                              e.stopPropagation()
                              onMenuAction(act, r)
                            }}
                          >
                            {act}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
