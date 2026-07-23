
import {Router} from "./router";


// 🔥 1. Импорт стилей (теперь Webpack их обработает благодаря css-loader)
import 'bootstrap/dist/css/bootstrap.css';
import 'flatpickr/dist/flatpickr.css';
import 'bootstrap/dist/js/bootstrap.bundle.js';

class App {

    private router: Router;
    constructor() {
        this.router = new Router();
        window.addEventListener('DOMContentLoaded', this.handleRoutingChanging.bind(this));
        window.addEventListener('popstate', this.handleRoutingChanging.bind(this));
    }

    handleRoutingChanging() {
        this.router.openRoute().then();
    }
}

(new App());