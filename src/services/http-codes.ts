export default class HttpCodes {
    static get delete() {
        return 204;
    }

    static get post() {
        return 201;
    }

    static get patch() {
        return 200;
    }

    static get put() {
        return 200;
    }

    static get get() {
        return 200;
    }

    static get notFound() {
        return 404;
    }

    static get badRequest() {
        return 400;
    }

    static get partialContent() {
        return 206;
    }
}
