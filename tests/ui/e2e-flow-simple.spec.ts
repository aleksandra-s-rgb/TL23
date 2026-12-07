import { test } from '../../fixtures/delivery.fixture'
import { faker } from '@faker-js/faker/locale/en'
import { BASE_API, orderPath, PASSWORD, USERNAME } from '../../config/env-data'
import { LoginPage } from '../../pom/pages/LoginPage'
import { OrderPage } from '../../pom/pages/OrderPage'
import { expect } from '@playwright/test'
import { request } from 'node:http'

test.describe('All tests', async () => {
  test('TL-17.1 signIn button disabled when incorrect data inserted', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.open()
    await loginPage.usernameField.fill(faker.lorem.word(2))
    await loginPage.passwordField.fill(faker.lorem.word(7))
    await loginPage.signInButton.checkVisible(true)
    await loginPage.signInButton.checkEnabled(false)
  })

  test('TL-17.2 login with correct credentials and verify order creation page', async ({
    page,
  }) => {
    const loginPage = new LoginPage(page)
    const orderCreationPage = new OrderPage(page)

    await loginPage.open()
    await loginPage.signIn(USERNAME, PASSWORD)

    await orderCreationPage.statusButton.checkVisible()
    await orderCreationPage.usernameField.checkVisible()
    await orderCreationPage.phoneField.checkVisible()
    await orderCreationPage.commentField.checkVisible()
    // verify at least few elements on the order creation page
  })

  test('TL-23.1 verify order creation page', async ({ OrderCreation }) => {
    await OrderCreation.statusButton.checkVisible()
    await OrderCreation.usernameField.checkVisible()
    await OrderCreation.phoneField.checkVisible()
    await OrderCreation.commentField.checkVisible()
  })

  test('TL-23.2 verify order creation page', async ({ OrderCreation, orderId }) => {
    await OrderCreation.statusButton.checkVisible()
    await OrderCreation.usernameField.checkVisible()
    await OrderCreation.phoneField.checkVisible()
    await OrderCreation.commentField.checkVisible()
    await OrderCreation.statusButton.click()
    await OrderCreation.statusInput.fill(orderId)
    await OrderCreation.trackButton.click()

    await expect(OrderCreation.page.getByTestId('customerName-value')).toHaveText('testCustomer')
    await expect(OrderCreation.page.getByTestId('customerPhone-value')).toHaveText('12345678')
    await expect(OrderCreation.page.getByTestId('comment-value')).toHaveText('test')
  })

  test('TL-23.4 create an order', async ({ OrderCreation }) => {
    await OrderCreation.usernameField.checkVisible()
    await OrderCreation.phoneField.checkVisible()
    await OrderCreation.commentField.checkVisible()
    const responsePromise = OrderCreation.page.waitForResponse((response) => {
      const url = new URL(response.url())
      return response.request().method() === 'POST' && /\/orders\/?$/.test(url.pathname)
    })
    await OrderCreation.createOrder('Alice', 55664738, 'Make an order')
    const response = await responsePromise
    const responseText = await response.text()
    const responseBody = JSON.parse(responseText)
    const orderId = responseBody.id

    await OrderCreation.closeOrderPopupButton.click()
    await OrderCreation.statusButton.click()
    await OrderCreation.statusInput.fill(String(orderId))
    await OrderCreation.trackButton.click()

    await expect(OrderCreation.page.getByTestId('customerName-value')).toHaveText('Alice')
    await expect(OrderCreation.page.getByTestId('customerPhone-value')).toHaveText('55664738')
    await expect(OrderCreation.page.getByTestId('comment-value')).toHaveText('Make an order')
  })
})
