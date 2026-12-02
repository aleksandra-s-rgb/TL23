import { expect, Locator, Page } from '@playwright/test'

import { AuthorizedPage } from './AuthorizedPage'

export class DeliveredOrderPage extends AuthorizedPage {
  readonly page: Page
  readonly orderDetailsBlock: Locator
  readonly deliveredStatus: Locator
  readonly orderDetails: Locator
  readonly customerName: Locator
  // add more locators here

  constructor(page: Page) {
    super(page)
    this.page = page
    this.orderDetailsBlock = page.locator('.order-details')
    this.deliveredStatus = page.getByTestId('status-DELIVERED-active')
    this.orderDetails = page.locator('.order-details')
    this.customerName = page.getByTestId('customerName-value')
  }

  async visibleOrderDetails(visible = true): Promise<void> {
    await expect(this.orderDetails).toBeVisible({ visible })
  }


  async deliveredStatusCheck(): Promise<void>{
    await expect(this.deliveredStatus).toHaveText('DELIVERED')
    await expect(this.deliveredStatus).toHaveClass(/status-list__status_active/)
    await expect(this.page.locator('[data-name="status-item-3"]')).toContainText('Order has been delivered')
  }
}
