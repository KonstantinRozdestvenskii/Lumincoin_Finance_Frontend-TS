import {HttpUtils} from "../../../utils/http-utils";
import type {DefaultResponseType} from "../../../types/default-response.type";
import type {CategoriesResponseType} from "../../../types/categories-response.type";

export class CategoriesExpenseView {

    readonly addButtonElement: HTMLElement | null;
    private popupElement: HTMLElement | null;

    constructor() {

        this.addButtonElement = document.getElementById("add-btn");
        this.popupElement = document.getElementById('popup');

        if (this.popupElement) {
            this.popupElement.classList.add('d-none');
        }

        this.getCategories().then();
    }

    private async getCategories(): Promise<void> {
        const result: DefaultResponseType | CategoriesResponseType[] = await HttpUtils.request('/categories/expense');

        if (!result && (result as DefaultResponseType).error) {
            return alert('Возникла ошибка при запросе категории. Обратитесь в поддержку');
        }

        this.showCards((result as CategoriesResponseType[]));

    }

    private showCards(categoriesList: CategoriesResponseType[]): void {

        categoriesList.forEach((category: CategoriesResponseType) => {
            const cardColumn = document.createElement('div');
            cardColumn.classList.add('col');

            const card = document.createElement('div');
            card.classList.add('categories');
            card.classList.add('p-3');
            card.classList.add('border');
            card.classList.add('rounded-3');

            const cardTitle = document.createElement('h2');
            cardTitle.classList.add('mb-2');
            cardTitle.classList.add('fs-3');
            cardTitle.innerText = category.title;

            const cardAction = document.createElement('div');
            cardAction.classList.add('d-flex');
            cardAction.classList.add('flex-wrap');
            cardAction.classList.add('flex-sm-nowrap');
            cardAction.classList.add('gap-2');

            const editButton = document.createElement('a');
            editButton.classList.add('btn');
            editButton.classList.add('btn-primary');
            editButton.classList.add('me-2');
            editButton.classList.add('text-decoration-none');
            editButton.href = '#/categories/expense/edit?id=' + category.id;
            editButton.innerText = "Редактировать"

            const deleteButton = document.createElement('a');
            deleteButton.classList.add('btn');
            deleteButton.classList.add('btn-danger');
            deleteButton.classList.add('me-2');
            deleteButton.classList.add('text-decoration-none');
            deleteButton.href = 'javascript:void(0)'
            deleteButton.innerText = "Удалить"
            deleteButton.addEventListener('click', e => {
                if (this.popupElement) {
                    this.popupElement.classList.remove('d-none');
                    this.popupInitEvents(category.id);
                }
            });

            cardAction.appendChild(editButton);
            cardAction.appendChild(deleteButton);

            card.appendChild(cardTitle);
            card.appendChild(cardAction);

            cardColumn.appendChild(card);

            if (this.addButtonElement && this.addButtonElement.parentNode) {
                this.addButtonElement.parentNode.insertBefore(cardColumn, this.addButtonElement);
            }
        })

    }

    private popupInitEvents(id: number): void {
        const deleteConfirmationButton: HTMLElement | null = document.getElementById('delete-confirmation');
        if (deleteConfirmationButton) {
            deleteConfirmationButton.addEventListener('click', (e) => {
                e.preventDefault();
                window.location.hash = '#/categories/expense/delete?id=' + id;
            });
        }

        const deleteCancelButton: HTMLElement | null = document.getElementById('delete-cancel');
        if (deleteCancelButton) {
            deleteCancelButton.addEventListener('click', e => {
                if (this.popupElement) {
                    this.popupElement.classList.add('d-none');
                }
                window.location.hash = '#/categories/expense';
            })
        }
    }
}