import { expect } from '@playwright/test'
import { test } from '../../fixtures/delivery.fixture'
import { faker } from '@faker-js/faker/locale/en'
import { LoginPage } from '../../pom/pages/LoginPage'
import { OrderPage } from '../../pom/pages/OrderPage'
import { NotFoundPage } from '../../pom/pages/NotFoundPage'
import { ServerErrorPage } from '../../pom/pages/ServerErrorPage'
import { DeliveredOrderPage } from '../../pom/pages/DeliveredOrderPage'
import { deliveredOrderResponse } from '../../fixtures/test-data'

const beUrl = 'https://backend.tallinn-learning.ee'
const tempJWT =
  'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJ1c2VyLXFhYS1hbGwiLCJleHAiOjE3OTU4ODcyNzcsImlhdCI6MTc5NTg2OTI3N30.YWyxMAix7zpn7UkDXa1iXrALmH9Qhhoht1hO_lnd6sshiTk-OUbPf6H-pBfcQeIFwxZ1zUcH_jHaJFHTl-yBzA'
const createdOrderResponse = {
  status: 'OPEN',
  courierId: null,
  customerName: 'test',
  customerPhone: '1534564544',
  comment: 'comment',
  id: 21274,
}

/*const deliveredOrderResponse = {
  status: 'DELIVERED',
  courierId: null,
  customerName: 'Delivered test order',
  customerPhone: '5551234',
  comment: 'Delivered order test',
  id: 42424,
}*/

test.describe('All tests TL_22', async () => {
  test('TL-22.1 mocked signIn test', async ({ page }) => {
    const loginPage = new LoginPage(page)
    const orderPage = new OrderPage(page)
    await loginPage.open()
    await loginPage.usernameField.fill(faker.lorem.word(10))
    await loginPage.passwordField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/login/student`, async (route) => {
      await route.fulfill({
        status: 200,
        body: tempJWT,
      })
    })
    await loginPage.signInButton.click()
    await orderPage.statusButton.checkVisible(true)
  })

  test('TL-22.2 mocked create order test', async ({ page }) => {
    const loginPage = new LoginPage(page)
    const orderPage = new OrderPage(page)
    await loginPage.open()
    await loginPage.usernameField.fill(faker.lorem.word(10))
    await loginPage.passwordField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/login/student`, async (route) => {
      await route.fulfill({
        status: 200,
        body: tempJWT,
      })
    })
    await loginPage.signInButton.click()
    await orderPage.statusButton.checkVisible(true)

    await orderPage.usernameField.fill(faker.lorem.word(10))
    await orderPage.phoneField.fill(faker.lorem.word(10))
    await orderPage.commentField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/orders**`, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify(createdOrderResponse),
        })
      } else if (route.request().method() === 'GET') {
      } else {
        await route.abort()
      }
    })
    await orderPage.orderButton.click()
    const innerText = await orderPage.notificationPopupText.innerText()
    expect(innerText.includes(String(createdOrderResponse.id))).toBeTruthy()
  })

  test('TL-22.3 mocked find order test', async ({ page }) => {
    const loginPage = new LoginPage(page)
    const orderPage = new OrderPage(page)
    await loginPage.open()
    await loginPage.usernameField.fill(faker.lorem.word(10))
    await loginPage.passwordField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/login/student`, async (route) => {
      await route.fulfill({
        status: 200,
        body: tempJWT,
      })
    })
    await loginPage.signInButton.click()
    await orderPage.statusButton.checkVisible(true)

    await orderPage.usernameField.fill(faker.lorem.word(10))
    await orderPage.phoneField.fill(faker.lorem.word(10))
    await orderPage.commentField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/orders**`, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify(createdOrderResponse),
        })
      } else if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify(createdOrderResponse),
        })
      } else {
        await route.abort()
      }
    })
    await orderPage.orderButton.click()
    const innerText = await orderPage.notificationPopupText.innerText()
    expect(innerText.includes(String(createdOrderResponse.id))).toBeTruthy()

    await orderPage.closeOrderPopupButton.click()
    await orderPage.statusButton.click()
    await orderPage.statusInput.fill(createdOrderResponse.id)
    await orderPage.trackButton.click()
    await expect(page.locator('.order-details')).toBeVisible()
  })

  test('TL-22.4 mocked order not found', async ({ page }) => {
    const loginPage = new LoginPage(page)
    const orderPage = new OrderPage(page)
    const notFoundPage = new NotFoundPage(page)
    await loginPage.open()
    await loginPage.usernameField.fill(faker.lorem.word(10))
    await loginPage.passwordField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/login/student`, async (route) => {
      await route.fulfill({
        status: 200,
        body: tempJWT,
      })
    })
    await loginPage.signInButton.click()
    await orderPage.statusButton.checkVisible(true)

    await orderPage.usernameField.fill(faker.lorem.word(10))
    await orderPage.phoneField.fill(faker.lorem.word(10))
    await orderPage.commentField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/orders**`, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify(createdOrderResponse),
        })
      } else {
        await route.abort()
      }
    })
    await orderPage.orderButton.click()
    const innerText = await orderPage.notificationPopupText.innerText()
    expect(innerText.includes(String(createdOrderResponse.id))).toBeTruthy()

    await orderPage.closeOrderPopupButton.click()
    await page.route(`${beUrl}/orders**`, async (route) => {
      if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 200,
          body: '',
        })
      } else {
        await route.abort()
      }
    })
    await orderPage.statusButton.click()
    await orderPage.statusInput.fill(createdOrderResponse.id)
    await orderPage.trackButton.click()
    await notFoundPage.checkNotFoundPageVisible()
  })

  test('TL-22.5 mocked delivered order status', async ({ page }) => {
    const loginPage = new LoginPage(page)
    const orderPage = new OrderPage(page)
    await loginPage.open()
    await loginPage.usernameField.fill(faker.lorem.word(10))
    await loginPage.passwordField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/login/student`, async (route) => {
      await route.fulfill({
        status: 200,
        body: tempJWT,
      })
    })
    await loginPage.signInButton.click()
    await orderPage.statusButton.checkVisible(true)

    await page.route(`${beUrl}/orders/${deliveredOrderResponse.id}**`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(deliveredOrderResponse),
      })
    })

    await orderPage.statusButton.click()
    await orderPage.statusInput.fill(deliveredOrderResponse.id)
    await orderPage.trackButton.click()

    await expect(page.locator('.order-details')).toBeVisible()
    await expect(page.getByTestId('customerName-value')).toHaveText(
      deliveredOrderResponse.customerName,
    )
    const deliveredStatus = page.getByTestId('status-DELIVERED-active')
    await expect(deliveredStatus).toHaveText('DELIVERED')
    await expect(deliveredStatus).toHaveClass(/status-list__status_active/)
    await expect(page.locator('[data-name="status-item-3"]')).toContainText(
      'Order has been delivered',
    )
  })

  test('TL-22.6 mocked signIn test, server error 500', async ({ page }) => {
    const errorPage = new ServerErrorPage(page)
    const loginPage = new LoginPage(page)
    const orderPage = new OrderPage(page)

    await loginPage.open()
    await loginPage.usernameField.fill(faker.lorem.word(10))
    await loginPage.passwordField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/login/student`, async (route) => {
      await route.fulfill({
        status: 200,
        body: tempJWT,
      })
    })
    await loginPage.signInButton.click()
    await orderPage.statusButton.checkVisible(true)

    await orderPage.usernameField.fill(faker.lorem.word(10))
    await orderPage.phoneField.fill(faker.lorem.word(10))
    await orderPage.commentField.fill(faker.lorem.word(10))
    await page.route(`${beUrl}/orders**`, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          body: JSON.stringify(createdOrderResponse),
        })
      } else if (route.request().method() === 'GET') {
        await route.fulfill({
          status: 500,
          body: 'Internal Server Error',
        })
      } else {
        await route.abort()
      }
    })
    await orderPage.orderButton.click()
    const innerText = await orderPage.notificationPopupText.innerText()
    expect(innerText.includes(String(createdOrderResponse.id))).toBeTruthy()

    await orderPage.closeOrderPopupButton.click()
    await orderPage.statusButton.click()
    await orderPage.statusInput.fill(createdOrderResponse.id)
    await orderPage.trackButton.click()
    await errorPage.checkServerErrorPageVisible()
  })

  test('TL-23.3 mocked delivered order status with fixture', async ({
    OrderCreation,
    deliveredOrderResponseMock,
  }) => {
    const deliveredOrderPage = new DeliveredOrderPage(OrderCreation.page)
    await OrderCreation.statusButton.checkVisible(true)

    await OrderCreation.statusButton.click()
    await OrderCreation.statusInput.fill(deliveredOrderResponse.id)
    await OrderCreation.trackButton.click()
    console.log(`delivered order response id is ${deliveredOrderResponse.id}`)

    await deliveredOrderPage.visibleOrderDetails()
    await expect(OrderCreation.page.getByTestId('customerName-value')).toHaveText(
      deliveredOrderResponse.customerName,
    )
    console.log(`customer name is ${deliveredOrderResponse.customerName}`)
    await deliveredOrderPage.deliveredStatusCheck()
  })
})
