import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const bunName = 'Краторная булка N-200i';
const fillingName = 'Биокотлета из марсианской Магнолии';
const sauceName = 'Соус Spicy-X';

const addIngredient = async (page: Page, id: string): Promise<void> => {
  await page
    .getByTestId('ingredient-' + id)
    .getByRole('button', { name: 'Добавить' })
    .click();
};

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/hars/ingredients.har', {
    url: '**/api/**',
    notFound: 'abort',
  });
  await page.routeFromHAR('tests/hars/user.har', {
    url: '**/api/auth/user',
    notFound: 'abort',
  });
  await page.routeFromHAR('tests/hars/order.har', {
    url: '**/api/orders',
    notFound: 'abort',
  });
});

test.describe('Добавление ингредиентов в конструктор', () => {
  test('добавляет начинку из списка в пустой конструктор', async ({ page }) => {
    await page.goto('/');
    const constructor = page.getByTestId('burger-constructor');
    await expect(constructor.getByText('Выберите начинку')).toBeVisible();

    await addIngredient(page, 'main-001');

    await expect(constructor.getByText(fillingName, { exact: true })).toBeVisible();
    await expect(constructor.getByText('Выберите начинку')).toHaveCount(0);
    await expect(
      constructor.getByRole('button', { name: 'Оформить заказ' })
    ).toBeDisabled();
  });

  test('собирает бургер с двумя половинками булки, начинкой и соусом', async ({
    page,
  }) => {
    await page.goto('/');
    const constructor = page.getByTestId('burger-constructor');

    await addIngredient(page, 'bun-001');
    await addIngredient(page, 'main-001');
    await addIngredient(page, 'sauce-001');

    await expect(
      constructor.getByText(bunName + ' (верх)', { exact: true })
    ).toBeVisible();
    await expect(
      constructor.getByText(bunName + ' (низ)', { exact: true })
    ).toBeVisible();
    await expect(constructor.getByText(fillingName, { exact: true })).toBeVisible();
    await expect(constructor.getByText(sauceName, { exact: true })).toBeVisible();
    await expect(
      constructor.getByText(String(1255 * 2 + 424 + 90), { exact: true })
    ).toBeVisible();
    await expect(
      constructor.getByRole('button', { name: 'Оформить заказ' })
    ).toBeEnabled();
  });
});

test.describe('Модальное окно ингредиента', () => {
  for (const ingredient of [
    {
      id: 'bun-001',
      name: bunName,
      calories: 420,
      proteins: 80,
      fat: 24,
      carbohydrates: 53,
    },
    {
      id: 'main-001',
      name: fillingName,
      calories: 4242,
      proteins: 420,
      fat: 142,
      carbohydrates: 242,
    },
    {
      id: 'sauce-001',
      name: sauceName,
      calories: 30,
      proteins: 7,
      fat: 30,
      carbohydrates: 2,
    },
  ]) {
    test(
      'показывает данные выбранного ингредиента: ' + ingredient.name,
      async ({ page }) => {
        await page.goto('/');

        await page
          .getByTestId('ingredient-' + ingredient.id)
          .getByRole('link')
          .click();

        const modal = page.getByTestId('modal');
        await expect(modal).toBeVisible();
        await expect(
          modal.getByRole('heading', { name: 'Детали ингредиента', exact: true })
        ).toBeVisible();
        await expect(
          modal.getByRole('heading', { name: ingredient.name, exact: true })
        ).toBeVisible();
        await expect(page).toHaveURL('/ingredients/' + ingredient.id);
        for (const [label, value] of [
          ['Калории, ккал', ingredient.calories],
          ['Белки, г', ingredient.proteins],
          ['Жиры, г', ingredient.fat],
          ['Углеводы, г', ingredient.carbohydrates],
        ] as const) {
          const nutrient = modal
            .getByRole('listitem')
            .filter({ has: page.getByText(label, { exact: true }) });
          await expect(nutrient.getByText(String(value), { exact: true })).toBeVisible();
        }
        await expect(
          page.getByRole('heading', { name: 'Соберите бургер' })
        ).toBeVisible();
      }
    );
  }

  test('закрывается по клику на крестик', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('ingredient-bun-001').getByRole('link').click();
    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();

    await modal.getByRole('button', { name: 'Закрыть', exact: true }).click();

    await expect(modal).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('ingredient-main-001').getByRole('link').click();
    await expect(page.getByTestId('modal')).toBeVisible();

    await page.getByTestId('modal-overlay').click({ position: { x: 10, y: 10 } });

    await expect(page.getByTestId('modal')).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });

  test('закрывается нажатием Escape', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('ingredient-sauce-001').getByRole('link').click();
    await expect(page.getByTestId('modal')).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(page.getByTestId('modal')).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });
});

test.describe('Создание заказа', () => {
  test('отправляет состав бургера, показывает номер заказа, очищает конструктор и закрывает окно', async ({
    page,
    context,
    baseURL,
  }) => {
    const accessToken = 'Bearer test-access-token';
    await context.addCookies([
      { name: 'accessToken', value: encodeURIComponent(accessToken), url: baseURL! },
    ]);
    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });
    await page.goto('/');
    await expect(
      page.getByRole('link', { name: 'Тестовый пользователь', exact: true })
    ).toBeVisible();
    const constructor = page.getByTestId('burger-constructor');
    await addIngredient(page, 'bun-001');
    await addIngredient(page, 'main-001');
    await addIngredient(page, 'sauce-001');
    await expect(constructor.getByText(fillingName, { exact: true })).toBeVisible();

    const orderResponsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/orders') && response.request().method() === 'POST'
    );
    await constructor.getByRole('button', { name: 'Оформить заказ' }).click();
    const response = await orderResponsePromise;
    expect(response.status()).toBe(200);
    expect(response.request().postDataJSON()).toEqual({
      ingredients: ['bun-001', 'main-001', 'sauce-001', 'bun-001'],
    });
    expect(await response.request().headerValue('authorization')).toBe(accessToken);

    const modal = page.getByTestId('modal');
    await expect(
      modal.getByRole('heading', { name: '123456', exact: true })
    ).toBeVisible();
    await expect(
      modal.getByText('Ваш заказ начали готовить', { exact: true })
    ).toBeVisible();
    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      2
    );
    await expect(
      constructor.getByText('Выберите начинку', { exact: true })
    ).toBeVisible();
    await expect(
      constructor.getByText(bunName + ' (верх)', { exact: true })
    ).toHaveCount(0);
    await expect(constructor.getByText(bunName + ' (низ)', { exact: true })).toHaveCount(
      0
    );
    await expect(constructor.getByText(fillingName, { exact: true })).toHaveCount(0);
    await expect(constructor.getByText(sauceName, { exact: true })).toHaveCount(0);
    await expect(constructor.getByText('0', { exact: true })).toBeVisible();
    await expect(
      constructor.getByRole('button', { name: 'Оформить заказ' })
    ).toBeDisabled();

    await modal.getByRole('button', { name: 'Закрыть', exact: true }).click();

    await expect(modal).toHaveCount(0);
    await expect(page.getByTestId('modal-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
  });
});
