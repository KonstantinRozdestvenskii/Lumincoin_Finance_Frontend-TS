import {MainPage} from "./components/main";
import {Login} from "./components/auth/login";
import {SignUp} from "./components/auth/sign-up";
import {Logout} from "./components/auth/logout";
import {CategoriesIncomeView} from "./components/categories/categories-income/categories-income-view";
import {CategoriesIncomeCreate} from "./components/categories/categories-income/categories-income-create";
import {CategoriesIncomeEdit} from "./components/categories/categories-income/categories-income-edit";
import {CategoriesExpenseView} from "./components/categories/categories-expense/categories-expense-view";
import {CategoriesExpenseCreate} from "./components/categories/categories-expense/categories-expense-create";
import {CategoriesExpenseEdit} from "./components/categories/categories-expense/categories-expense-edit";
import {CategoriesIncomeDelete} from "./components/categories/categories-income/categories-income-delete";
import {CategoriesExpenseDelete} from "./components/categories/categories-expense/categories-expense-delete";
import {OperationsView} from "./components/operations/operations-view";
import {OperationsCreate} from "./components/operations/operations-create";
import {OperationsEdit} from "./components/operations/operations-edit";
import {OperationsDelete} from "./components/operations/operations-delete";
import {AuthUtils} from "./utils/auth-utils";
import {HttpUtils} from "./utils/http-utils";
import {CommonUtils} from "./utils/common-utils";
import type {RouteType} from "./types/route.type";
import type {AuthInfoType} from "./types/auth-info-type";
import type {HashParamsType} from "./types/hash-params.type";

export class Router {
    private titlePageElement: HTMLElement | null = null;
    private contentPageElement: HTMLElement | null = null;
    private balanceElements: HTMLCollectionOf<Element> | null = null;
    private balancePopupElement: HTMLElement | null = null;
    private balanceInputElement: HTMLInputElement | null = null;
    private currentRoute: RouteType | null;
    private routes: RouteType[];

    constructor() {
        this.titlePageElement = document.getElementById('title');
        this.contentPageElement = document.getElementById('content');
        this.currentRoute = null;
        this.routes = [
            {
                route: '#/',
                title: 'Главная',
                filePathTemplate: '/templates/pages/main.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new MainPage();
                },
                styles: ['main.css']
            },
            {
                route: '#/404',
                title: 'Страница не найдена',
                filePathTemplate: '/templates/pages/404.html',
                load: () => {
                }
            },
            {
                route: '#/login',
                title: 'Авторизация',
                filePathTemplate: '/templates/pages/auth/login.html',
                load: () => {
                    new Login();
                },
                styles: ['auth.css']
            },
            {
                route: '#/signup',
                title: 'Регистрация',
                filePathTemplate: '/templates/pages/auth/signup.html',
                load: () => {
                    new SignUp();
                },
                styles: ['auth.css']
            },
            {
                route: '#/logout',
                load: () => {
                    new Logout();
                }
            },
            {
                route: '#/categories/income',
                title: 'Категории доходов',
                filePathTemplate: '/templates/pages/categories/categories-income/view.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CategoriesIncomeView();
                },
                styles: ['categories.css']
            },
            {
                route: '#/categories/income/create',
                title: 'Создание категории доходов',
                filePathTemplate: '/templates/pages/categories/categories-income/create.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CategoriesIncomeCreate();
                },
                styles: ['categories-create.css']
            },
            {
                route: '#/categories/income/edit',
                title: 'Редактирование категории доходов',
                filePathTemplate: '/templates/pages/categories/categories-income/edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CategoriesIncomeEdit();
                },
                styles: ['categories-create.css']
            },
            {
                route: '#/categories/income/delete',
                load: () => {
                    new CategoriesIncomeDelete();
                }
            },
            {
                route: '#/categories/expense',
                title: 'Категории расходов',
                filePathTemplate: '/templates/pages/categories/categories-expense/view.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CategoriesExpenseView();
                },
                styles: ['categories.css']
            },
            {
                route: '#/categories/expense/create',
                title: 'Создание категории расходов',
                filePathTemplate: '/templates/pages/categories/categories-expense/create.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CategoriesExpenseCreate();
                },
                styles: ['categories-create.css']
            },
            {
                route: '#/categories/expense/edit',
                title: 'Редактирование категории расходов',
                filePathTemplate: '/templates/pages/categories/categories-expense/edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new CategoriesExpenseEdit();
                },
                styles: ['categories-create.css']
            },
            {
                route: '#/categories/expense/delete',
                load: () => {
                    new CategoriesExpenseDelete();
                }
            },
            {
                route: '#/operations',
                title: 'Доходы и расходы',
                filePathTemplate: '/templates/pages/operations/view.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new OperationsView();
                },
                styles: ['operations.css']
            },
            {
                route: '#/operations/create',
                title: 'Создание операции',
                filePathTemplate: '/templates/pages/operations/create.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new OperationsCreate();
                },
                styles: ['operations-create.css']
            },
            {
                route: '#/operations/edit',
                title: 'Редактирование операции',
                filePathTemplate: '/templates/pages/operations/edit.html',
                useLayout: '/templates/layout.html',
                load: () => {
                    new OperationsEdit();
                },
                styles: ['operations-create.css']
            },
            {
                route: '#/operations/delete',
                load: () => {
                    new OperationsDelete();
                }
            }
        ];
        const authInfo: AuthInfoType | null = AuthUtils.getAuthInfo();
        if (!window.location.hash) {
            if (authInfo) {
                if (!authInfo.accessToken || !authInfo.refreshToken || !authInfo.userInfo) {
                    window.location.hash = '#/login';
                } else {
                    window.location.hash = '#/';
                }
            } else {
                window.location.hash = '#/login'
            }
        }
    }

    public async openRoute(): Promise<void> {
        const oldRoute: RouteType | null = this.currentRoute;
        const urlRoute: string = window.location.hash.split('?')[0]!;
        const newRoute: RouteType | undefined = this.routes.find(item => item.route === urlRoute);

        if (!newRoute) {
            window.location.hash = '#/404';
            return;
        }

        if (!AuthUtils.getAuthInfo(AuthUtils.accessTokenKey) &&
            newRoute.route !== '#/login' &&
            newRoute.route !== '#/signup' &&
            newRoute.route !== '#/logout') {
            window.location.hash = '#/login';
            return;
        }

        // ОЧИСТКА BODY: удаляем всё, кроме div#content
        const contentElement: HTMLElement | null = document.getElementById('content');
        const bodyChildren: Element[] = Array.from(document.body.children);
        bodyChildren.forEach(child => {
            if (child !== contentElement) {
                child.remove();
            }
        });

        this.currentRoute = newRoute;

        // Очистка предыдущего роута (только пользовательские стили)
        if (oldRoute) {
            const prevRoute: RouteType | undefined = this.routes.find(item => item.route === oldRoute.route);
            if (prevRoute) {
                if (prevRoute.styles && prevRoute.styles.length > 0) {
                    prevRoute.styles.forEach(style => {
                        document.querySelector(`link[href='/css/${style}']`)?.remove();
                    });
                }
            }
        }

        // Загрузка стилей страницы
        if (newRoute.styles && newRoute.styles.length > 0) {
            newRoute.styles.forEach(style => {
                const styleElement = document.createElement('link');
                styleElement.rel = 'stylesheet';
                styleElement.href = '/css/' + style;
                document.head.appendChild(styleElement);
            });
        }

        // Обновление заголовка
        if (newRoute.title) {
            if (this.titlePageElement) {
                this.titlePageElement.innerText = newRoute.title + ' | Luminincoin Finance';
            }
        }

        // Загрузка шаблонов
        if (newRoute.filePathTemplate) {
            if (newRoute.useLayout) {
                // 1. Вставляем layout (сайдбар + хедер) в content
                if (this.contentPageElement) {
                    this.contentPageElement.innerHTML = await fetch(newRoute.useLayout)
                        .then(response => response.text());
                }
                // 2. Добавляем шаблон страницы в конец блока content
                const templateHTML = await fetch(newRoute.filePathTemplate)
                    .then(response => response.text());
                if (this.contentPageElement) {
                    this.contentPageElement.insertAdjacentHTML('beforeend', templateHTML);
                }

                // 3. Заполняем информацию о пользователе
                const userNameElements: HTMLCollectionOf<Element> = document.getElementsByClassName('user-name');
                let userName: string | null = null;
                const userInfoData: AuthInfoType | null = AuthUtils.getAuthInfo(AuthUtils.userInfoKey);
                if (userInfoData && userInfoData[AuthUtils.userInfoKey]) {
                    const userInfoJson = JSON.parse(userInfoData[AuthUtils.userInfoKey] as string);
                    userName = userInfoJson.name;
                }
                for (let i = 0; i < userNameElements.length; i++) {
                    (userNameElements[i] as HTMLElement).innerText = userName || '';
                }

                // 4. Делаем активным текущий пункт меню
                this.activateMenuItem(newRoute);

                // 5. Обновляем баланс
                this.balanceElements = document.getElementsByClassName('balance');
                this.refreshBalance().then();

                // 6. Редактирование баланса
                this.balancePopupElement = document.getElementById('popup-balance');
                if (this.balancePopupElement) {
                    this.balancePopupElement.classList.add('d-none');
                }
                this.balanceInputElement = (document.getElementById('balance-value') as HTMLInputElement);
                for (const balanceElement of this.balanceElements) {
                    balanceElement.addEventListener('click', e => {
                        e.preventDefault();
                        this.showBalancePopup().then();
                    });
                }
                const balanceSaveElement: HTMLElement | null = document.getElementById('balance-save');
                if (balanceSaveElement) {
                    balanceSaveElement.addEventListener('click', e => {
                        e.preventDefault();
                        this.editBalance().then();
                    });
                }
                const balanceCancelElement: HTMLElement | null = document.getElementById('balance-cancel');
                if (balanceCancelElement) {
                    balanceCancelElement.addEventListener('click', e => {
                        e.preventDefault();
                        if (this.balancePopupElement) {
                            this.balancePopupElement.classList.add('d-none');
                        }
                    });
                }
            } else {
                // Если layout не используется — просто вставляем шаблон
                if (this.contentPageElement) {
                    this.contentPageElement.innerHTML = await fetch(newRoute.filePathTemplate)
                        .then(response => response.text());
                }
            }
        }

        // Инициализация страницы
        if (newRoute.load && typeof newRoute.load === 'function') {
            newRoute.load();
        }
    }

    private activateMenuItem(route: RouteType) {
        let currentRoute: string = route.route;

        const isOperationsSpecialCase: boolean = currentRoute.startsWith('#/operations/create') ||
            currentRoute.startsWith('#/operations/edit');

        if (isOperationsSpecialCase) {
            const params: HashParamsType = CommonUtils.getHashParams();
            const target: string | undefined = params.target;

            if (target === 'income') {
                currentRoute = '#/categories/income';
            } else if (target === 'expense') {
                currentRoute = '#/categories/expense';
            }
        }

        document.querySelectorAll('.nav-link, li.nav-item.rounded-2, a.btn-toggle')
            .forEach(el => el.classList.remove('active'));

        document.querySelectorAll('.nav-link').forEach(item => {
            const href = item.getAttribute('href');
            if (!href) return;

            if (isOperationsSpecialCase && href === '#/operations') {
                return;
            }

            const isActive = (currentRoute.includes(href) && href !== '#/') ||
                (currentRoute === '#/' && href === '#/');

            if (isActive) {
                item.classList.add('active');
                const collapse = item.closest('.collapse');
                if (collapse) {
                    const topLevelItem = item.closest('li.nav-item.rounded-2');
                    if (topLevelItem) topLevelItem.classList.add('active');
                    const toggle = collapse.parentElement?.querySelector('a.btn-toggle');
                    if (toggle) toggle.classList.add('active');

                    // Разворачиваем меню через Bootstrap API
                    if (!collapse.classList.contains('show')) {
                        const bootstrap = (window as any).bootstrap;
                        if (bootstrap) {
                            new bootstrap.Collapse(collapse, {toggle: true});
                        }
                    }
                }
            }
        });
    }

    private async getBalance(): Promise<number> {
        const result: any = await HttpUtils.request('/balance', 'GET', true);
        let balance: number = 0;
        if (!result || (result && result.error)) {
            alert('Возникла ошибка при запросе баланса. Обратитесь в поддержку');
            balance = 0;
        } else {
            balance = result.balance;
        }
        return balance;
    }

    async refreshBalance() {
        const balance: number = await this.getBalance();
        if (this.balanceElements) {
            for (const balanceElement of this.balanceElements) {
                if (balanceElement) {
                    const balanceSpanElement: HTMLElement | null = balanceElement.querySelector('span');
                    if (balanceSpanElement) {
                        balanceSpanElement.innerText = balance + '$';
                    }
                }
            }
        }
    }

    async showBalancePopup() {
        if (this.balancePopupElement) {
            this.balancePopupElement.classList.remove('d-none');
        }
        if (this.balanceInputElement) {
            this.balanceInputElement.value = (await this.getBalance()).toString();
        }
    }

    private async editBalance(): Promise<void> {
        if (this.balanceInputElement && this.balanceInputElement.value) {
            const result = await HttpUtils.request('/balance', 'PUT', true, {
                newBalance: Number(this.balanceInputElement.value)
            });
            if (!result || (result && result.error)) {
                alert('Возникла ошибка при изменении баланса. Обратитесь в поддержку');
            }
        }
        if (this.balancePopupElement) {
            this.balancePopupElement.classList.add('d-none');
        }
        await this.refreshBalance();
    }
}