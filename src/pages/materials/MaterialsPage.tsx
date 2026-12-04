import { Page } from '../../ui'
import { ReceiptHead } from './ReceiptHead'
import { Printer } from './Printer'
import { Totals } from './Totals'
import { MoneyBlock } from './MoneyBlock'
import { ReceiptFoot } from './ReceiptFoot'
import './page.css'

/** The Materials page: the receipt group by group with its status filter, then the totals and the money block. */
export function MaterialsPage() {
  return (
    <Page id="materials">
      <ReceiptHead />
      <Printer />
      <Totals />
      <MoneyBlock />
      <ReceiptFoot />
    </Page>
  )
}
