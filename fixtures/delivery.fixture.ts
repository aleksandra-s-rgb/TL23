import { Page, Route, test as base } from '@playwright/test'
import { BASE_API, loginPath, orderPath, PASSWORD, SERVICE_URL, USERNAME } from '../config/env-data'
import { OrderPage } from '../pom/pages/OrderPage'
import { LoginPage } from '../pom/pages/LoginPage'
import { faker } from '@faker-js/faker/locale/en'
import { deliveredOrderResponse } from './test-data'


type Fixtures = {
  testFixture: { result: number }
  OrderCreation: OrderPage
  auth: { jwt: string }
  orderId: string
  Login: LoginPage
  LoginMock: void
  deliveredOrderResponseMock: void
}

const user = {
  age: 18,
  name: 'Peter',
  custom: () => {

  }

}
user.custom()

export const test = base.extend<Fixtures>({
  /* testFixture: async(_,use)=>{
    console.log('fixture used')
    const result = 1 + 1;
    await use({result})
  },*/

  auth: async ({ request }, use) => {
    // Authorization fixture: Fetch JWT and provide it
    console.log('Init: getting jwt')
    const response = await request.post(`${BASE_API}${loginPath}`, {
      data: {
        username: USERNAME,
        password: PASSWORD,
      },
    })
    const jwt = await response.text()

    await use({ jwt })
  },

  OrderCreation: async ({ context, auth }, use) => {
    await context.addInitScript(
      ({ jwt, lang }: any) => {
        localStorage.setItem('jwt', jwt)
        localStorage.setItem('i18nextLng', lang)
      },
      { jwt: auth.jwt, lang: 'en' },
    )
    console.log('fixture used')
    const page = await context.newPage()
    const OrderCreation = new OrderPage(page)
    await OrderCreation.goto()

    await use(OrderCreation)
  },

  LoginMock: async ({ context, auth }, use) => {
    const page = await context.newPage()
    await page.route(`${BASE_API}/login/student`, async (route) => {
      await route.fulfill({
        status: 200,
        body: auth.jwt,
      })
    })
    console.log('mock for login used')
    await use()
  },

  Login: async ({ context }, use) => {
    const page = await context.newPage()
    const loginPage = new LoginPage(page)
    await loginPage.open()
    console.log(`the signin page is opened ${SERVICE_URL}`)
    await loginPage.signIn(faker.lorem.word(10), faker.lorem.word(10))
    console.log('the signin is successful')

    await use(loginPage)
  },

  orderId: async ({ auth, request }, use) => {
    // Order ID fixture: Create an order and expose the orderId
    const response = await request.post(`${BASE_API}${orderPath}`, {
      data: {
        comment: 'test',
        customerName: 'testCustomer',
        customerPhone: '12345678',
        status: 'OPEN',
      },
      headers: {
        Authorization: `Bearer ${auth.jwt}`,
      },
    })

    const responseData = await response.json()
    const orderId = responseData.id
    console.log('order created with id: ', orderId)
    await use(orderId)
  },

  deliveredOrderResponseMock: async ({OrderCreation}, use) => {
    await OrderCreation.page.route(
      `${BASE_API}/orders/${deliveredOrderResponse.id}**`,
      async (route: Route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(deliveredOrderResponse),
        })
      },
    )
    console.log('delivered order response mock is used')
    await use()
  }
})


export { expect } from '@playwright/test'