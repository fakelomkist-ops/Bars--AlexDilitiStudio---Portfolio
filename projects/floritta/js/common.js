// Only these <script type> values are JavaScript the browser would run on its own.
// Everything else (application/ld+json, text/template, text/x-handlebars …) is a
// data block: innerHTML already puts it in the DOM inert, and re-running it as a
// plain <script> throws "Unexpected token ':'" – that was ~60 % of the site's JS
// errors in Clarity (10.09.2026), 3 per size change on a product page.
const EXECUTABLE_SCRIPT_TYPES = ['', 'text/javascript', 'application/javascript', 'module'];

function isExecutableScript(script) {
    const type = (script.getAttribute('type') || '').trim().toLowerCase();
    return EXECUTABLE_SCRIPT_TYPES.includes(type);
}

function insertHtmlWithScripts(element, html) {
    element.innerHTML = html; // Вставляємо HTML у DOM

    // Знаходимо і виконуємо скрипти
    const scripts = element.querySelectorAll('script');
    scripts.forEach(script => {
        if (!isExecutableScript(script)) {
            return; // data block (JSON-LD etc.), nothing to execute
        }

        const newScript = document.createElement('script');
        if (script.type) {
            newScript.type = script.type; // keep "module" as a module
        }

        if (script.src) {
            newScript.src = script.src; // Якщо зовнішній скрипт
        } else {
            newScript.textContent = script.textContent; // Якщо inline-скрипт
        }

        document.body.appendChild(newScript); // Додаємо у DOM
        document.body.removeChild(newScript); // Видаляємо, щоб не засмічувати DOM
    });
}
function api_response(response) {
    if (response.data) {
        response.data.forEach(function (item) {
            console.log(item);
            // Перевірка наявності item.selector
            const element = item.selector
                ? document.querySelector(item.selector)
                : null; //
            //alert(element)
            // вставка
            if (item.method === 'append' && element) {
                element.insertAdjacentHTML('beforeend', item.content);
            } else if (item.method === 'prepend' && element) {
                element.insertAdjacentHTML('afterbegin', item.content);
            } else if (item.method == 'html' && element) {
                //alert(element+'-'+item.content)
                //insertHtmlWithScripts(element, item.content)
                var elements = document.querySelectorAll(item.selector);
                elements.forEach((el) => {
                    insertHtmlWithScripts(el, item.content)
                });
            } else if (item.method === 'text' && element) {
                var elements = document.querySelectorAll(item.selector);
                elements.forEach((el) => {
                    el.textContent = item.content;
                });
            } else if (item.method === 'replaceWith' && element) {
                element.outerHTML = item.content;
            }

            // прокрутка
            else if (item.method === 'scrollTop' && element) {
                element.scrollTop = element.scrollHeight;
            } else if (item.method === 'scroll' && item.selector) {
                const target = document.querySelector(item.selector);
                window.scrollTo({
                    top: target.offsetTop,
                    behavior: 'smooth',
                });
            }
            else if (item.method === 'val' && element) {
                //element.style.display = '';
                element.value = item.content;
            }
            // показати/сховати
            else if (item.method === 'show' && element) {
                element.style.display = '';
            } else if (item.method === 'hide' && element) {
                element.style.display = 'none';
            } else if (item.method === 'remove' && element) {
                element.remove();
            }
            else if (item.method === 'click' && element) {
                element.click();
            }
            // атрибути
            else if (item.method === 'prop' && element) {
                element[item.prop] = item.content;
            } else if (item.method === 'removeAttr' && element) {
                element.removeAttribute(item.content);
            } else if (item.method === 'addClass' && element) {
                document.querySelectorAll(item.selector).forEach(it => {
                    //alert(item.selector+ '-' +item.content)
                    it.classList.add(item.content); // Додаємо клас
                });
                //alert(11)
                //alert(item.content)
                //element.hide();
                //element.classList.add(item.content);
            } else if (item.method === 'removeClass' && element) {
                document.querySelectorAll(item.selector).forEach(it => {
                    //alert(item.selector+ '-' +item.content)
                    it.classList.remove(item.content); // Додаємо клас
                });

                //alert(22)
                //alert(item.content)
                //element.classList.remove(item.content);
            }

            // алерт
            else if (item.method === 'alert') {
                alert(item.content);
            }
            // переадресація
            else if (item.method === 'location') {
                window.location.href = item.content;
            }
            // оновлення сторінки
            else if (item.method === 'reload') {
                window.location.reload();
            }
            // модальне вікно (якщо є)
            else if (item.method === 'modal' && element) {
                console.log('Modal logic goes here.');
            }

            // виконання скрипта
            else if (item.method === 'script') {
                /*
                alert(item.content)
                const script = document.createElement('script');
                script.innerHTML = item.content;
                document.body.appendChild(item.content);
                /**/
                /*
                document.body.insertAdjacentHTML('beforeend', item.content);
                /**/
                // Генеруємо випадковий ID для скрипта
                let randomId = 'script-' + Math.random().toString(36).substr(2, 9);

                // Вставляємо HTML із скриптом у випадковий блок
                document.body.insertAdjacentHTML('beforeend', '<div id="' + randomId + '">' + item.content + '</div>');

                // Знаходимо цей конкретний блок зі скриптом
                let scriptBlock = document.getElementById(randomId);
                let scriptTag = scriptBlock.querySelector('script');

                // Створюємо новий скрипт і додаємо вміст динамічного скрипта
                let newScript = document.createElement('script');
                newScript.text = scriptTag.textContent;

                // Виконуємо скрипт
                document.body.appendChild(newScript);

                // Видаляємо блок після виконання
                scriptBlock.remove();

            } else {
                //alert(item.method);
            }
        });
    }

    // Обробка помилок
    if (response.error_text) {
        alert(response.error_text);
    } else {
        if (response._error) alert(response._error);
    }
}
function open_modal(popupId, popupClass) {
    // M58 H41: the cart popup opened by "Add to bag" (BasketController answers with
    // open_modal("#basket-popup")) – counted before Fancybox hides the cookie banner.
    if (popupId === '#basket-popup' && typeof window.flCartPopupOpen === 'function') {
        window.flCartPopupOpen();
    }
    Fancybox.show(
        [
            {
                src: popupId,
                type: 'inline',
            },
        ],
        {
            animated: true,
            animationEffect: 'fade',
            animationDuration: 300,
            mainClass: popupClass || '',
            // on: {
            //     open: () => {
            //         document.body.classList.add('search-popup-open');
            //     },
            //     close: () => {
            //         document.body.classList.remove('search-popup-open');
            //     },
            // },
        }
    );
}

// Asks the server for the session's current CSRF token (GET /api/csrf starts a new session when
// the old one expired) and refreshes every copy of it on the page. Resolves null on failure.
function refreshCsrfToken() {
    return fetch('/api/csrf', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin',
    })
        .then((response) => (response.ok ? response.json() : {}))
        .then((json) => {
            const token = json && json.token;
            if (!token) return null;
            document.querySelectorAll('input[name="_token"]').forEach((input) => {
                input.value = token;
            });
            const meta = document.querySelector('meta[name="csrf-token"]');
            if (meta) meta.setAttribute('content', token);
            return token;
        })
        .catch(() => null);
}

// Human-readable reason for a refused ajax form, by HTTP status. Validation (422) quotes the
// server's own messages (Laravel's `errors` map or `message`); everything else is generic.
function formErrorMessage(status, json) {
    if (status === 422) {
        const errors = json && json.errors ? Object.values(json.errors).flat() : [];
        return errors.length ? errors.join(' ') : (json && json.message) || 'Please check the form and try again.';
    }
    if (status === 419) {
        return 'This page has been open for a while – please reload it and send again.';
    }
    if (status === 429) {
        return 'Too many attempts – please wait a minute and try again.';
    }
    if (status === 403 && json && json.message) {
        return json.message;
    }
    return 'Something went wrong – please try again or reach us on WhatsApp.';
}

// Shows the message in the form's own error slot (.input_error — the lead and feedback popups
// have one); a form without the slot falls back to an alert so a failure is never silent.
function showFormError(form, message) {
    const slot = form.querySelector('.input_error');
    if (slot) {
        slot.textContent = message;
        if (message) slot.scrollIntoView({ block: 'nearest' });
    } else if (message) {
        alert(message);
    }
}

document.addEventListener('submit', function (e) {
    const form = e.target;

    // Перевіряємо, чи форма має клас `ajax`
    if (form.matches('form.ajax')) {
        e.preventDefault(); // Запобігаємо стандартній відправці форми

        const formData = new FormData(form);
        const action = form.dataset.action;
        let valid = true;

        const checkbox = form.querySelector('input[name="approval"]');
        const checkboxBlock = checkbox?.closest('.checkbox_block');

        checkboxBlock?.classList.remove('error');
        if (checkbox && !checkbox.checked) {
            valid = false;
            checkboxBlock?.classList.add('error');
            if (errorBlock) errorBlock.textContent = "Please agree with the Privacy Policy";
        }

        // Перевіряємо наявність атрибута `data-action`
        if (action) {
            // Валідація форми, якщо присутній клас `validate`
            if (form.classList.contains('validate')) {
                // Якщо потрібна валідація, необхідно додати власну функцію перевірки
                valid = form.checkValidity(); // Простий приклад валідації
            }

            // Відправляємо форму, якщо вона валідна
            if (valid) {
                const submitButton = form.querySelector('button[type=submit]');
                submitButton.classList.add('disabled'); // Додаємо клас `disabled` до кнопки

                form.classList.add('form_in_process');
                showFormError(form, '');

                const send = (retried) =>
                    fetch(action, {
                        method: form.getAttribute('method'),
                        body: formData,
                        headers: {
                            Accept: 'application/json',
                        },
                    }).then((response) =>
                        response
                            .json()
                            .catch(() => ({}))
                            .then((json) => {
                                // 419 = the CSRF token baked into the page no longer matches the
                                // session (the tab outlived the 2-hour session, typically). Fetch a
                                // fresh one and resend once instead of losing what was typed.
                                if (response.status === 419 && !retried) {
                                    return refreshCsrfToken().then((token) => {
                                        if (!token) return { status: response.status, json };
                                        formData.set('_token', token);
                                        return send(true);
                                    });
                                }
                                return { status: response.status, json };
                            })
                    );

                send(false)
                    .then(({ status, json }) => {
                        // A refused request (419 still, 422 validation, 429 throttle, 5xx) carries
                        // no `data` to render, so until 14.10.2026 the form just sat there and the
                        // customer never learnt the lead was lost. Say what happened.
                        if (status >= 400 && !json.data) {
                            showFormError(form, formErrorMessage(status, json));
                            form.classList.remove('form_in_process');
                            return;
                        }
                        // Якщо запит вдався і сервер повернув успіх
                        if (json.success) {
                            form.querySelectorAll(
                                'input:not([type=submit]):not([name=captcha]):not([type=hidden]), textarea, select'
                            ).forEach(function (input) {
                                input.value = ''; // Очищаємо поля форми
                            });
                        }
                        api_response(json); // Виклик функції обробки відповіді
                        form.classList.remove('form_in_process');

                    })
                    .catch((error) => {
                        alert('Error: ' + error.message); // Виведення помилки
                    })
                    .finally(() => {
                        setTimeout(function () {
                            submitButton.classList.remove('disabled'); // Знімаємо клас `disabled` з кнопки
                        }, 1000);
                    });
            }
        }
    }
});

document.addEventListener('click', function (e) {
    const target = e.target.closest('[data-api*="/"]');
    if (target) {
        e.preventDefault();

        let data = target.dataset;
        const url = data.api;
        const btn = target;

        // Якщо кнопка вже натиснута і не було відповіді від сервера, не робити нічого
        if (!btn.classList.contains('js_wait')) {
            btn.classList.add('js_wait');

            // Видаляємо атрибут data-api, щоб не дублікувати його в запиті
            delete data.api;

            fetch(url + '?' + new URLSearchParams(data), {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
                cache: 'no-cache',
            })
                .then((response) => response.json())
                .then((responseData) => {
                    api_response(responseData);
                })
                .catch(() => {
                    alert('error');
                })
                .finally(() => {
                    btn.classList.remove('js_wait');
                    // Повертаємо назад атрибут data-api
                    data.api = url;
                });
        }
    }
});
document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_buy_now');
    if (target) {
        const item = target.dataset.item;
        const product = target.dataset.product;
        add_chosen(product, item, 1)
    }
});






document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_email_stock');
    if (target) {
        const popupId = '#stock-popup';
        const popupClass = '';
        var $product = target.dataset.product;
        var $item = target.dataset.item;
        document.querySelector('#stock-popup input[name="product"]').value = $product;
        document.querySelector('#stock-popup input[name="item"]').value = $item;
        open_modal(popupId, popupClass);
    }
});














document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_ajax_load');
    if (target) {
        e.preventDefault();
        var url = target.getAttribute('href');
        fetch(url + '&ajax=1', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            cache: 'no-cache',
        })
            .then((response) => response.json())
            .then((responseData) => {
                history.pushState(null, '', url);
                api_response(responseData);


            })
            .catch(() => {
                //alert('error');
            })
            .finally(() => {
                //btn.classList.remove('js_wait');
                // Повертаємо назад атрибут data-api
                //data.api = url;
            });

    }
});

document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_add_to_cart');
    if (target) {
        const product = target.dataset.product;
        const item = target.dataset.item;
        //alert(item)
        change_basket(product, item, 1, 'add', 0)
    }
});

// "Upgrade" under the minimum-order notice (v2/shop/min_order_progress, M58 H54): the line of
// `from` moves to the bigger size `item` in place (BasketController::addProduct, type=upsize).
document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_min_order_upsize');
    if (target) {
        change_basket(target.dataset.product, target.dataset.item, target.dataset.count || 1, 'upsize', 0, { from_item: target.dataset.from });
    }
});

document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_add_to_cart_item');
    if (target) {
        const item = target.dataset.item;
        const product = target.dataset.product;
        add_chosen(product, item, 0)
    }
});


// "Add to bag" / "Buy now" of the product page. `chosen` tells the server that the customer
// picked this very variant (a catalogue card did not – BasketController::addProduct).
//
// Number balloons (v2/shop/pdp_number_picker) have no single variant and no quantity: the
// picker returns [{item, count}, …] – one entry per digit – or false while the colour or the
// number is missing; it has shown the customer what is missing then.
function add_chosen(product, item, $go_basket) {
    if (typeof window.florittaNumberPicker === 'function') {
        const digits = window.florittaNumberPicker();
        if (digits && digits.length) {
            // `number` – the whole number the digits spell («50»), for the note on every digit's line.
            change_basket(product, digits[0].item, digits[0].count, 'add', $go_basket, { chosen: 1, items: digits, number: digits.number });
        }
        return;
    }
    // A set with number balloons in the photo (v2/shop/pdp_number_set): the customer's own number
    // and the colour of the digits ride along; false = the number is missing and the page has
    // said so, null = the block is not on this page.
    const extra = { chosen: 1 };
    if (typeof window.florittaNumberSet === 'function') {
        const choice = window.florittaNumberSet();
        if (choice === false) return;
        if (choice) {
            extra.number = choice.number;
            extra.number_colour = choice.colour;
        }
    }
    const count = document.querySelector('.js_count_product').value;
    change_basket(product, item, count, 'add', $go_basket, extra);
}

// `extra` (optional): more fields for the request body — the checkout's add-on cards
// send { context: 'gift_options' } so the server re-renders them instead of opening
// the basket popup (BasketController::addProduct).
//
// When the product page's "Deliver to … on …" widget is on the page
// (shop/pdp_delivery_widget), the postcode / day / window picked there ride along as
// `delivery_prefill` and prefill the checkout (App\Support\DeliveryPrefill). Only for
// `add`: a quantity change or a removal must not overwrite an earlier choice.
function change_basket_payload(product, item, count, $type, $go_basket, extra) {
    const body = Object.assign({ product: product, item: item, count: count, type: $type, 'go_basket': $go_basket }, extra || {});
    if ($type === 'add' && typeof window.florittaDeliveryPrefill === 'function') {
        try {
            const prefill = window.florittaDeliveryPrefill();
            if (prefill) body.delivery_prefill = prefill;
        } catch (e) { /* the widget must never block adding to the basket */ }
    }
    return body;
}

function change_basket(product, item, count, $type, $go_basket, extra) {
    const body = JSON.stringify(change_basket_payload(product, item, count, $type, $go_basket, extra));

    const send = (csrfToken, retried) =>
        fetch('/api/basket_product_add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken,
                // The answer carries rendered popup HTML: tell the server which language this
                // page is in (App\Http\Middleware\SetAjaxSiteLocale), /api/… has no /{locale}.
                'X-Site-Locale': document.documentElement.lang || 'en',
            },
            body: body,
            cache: 'no-cache',
        }).then((response) =>
            response
                .json()
                .catch(() => ({}))
                .then((json) => {
                    // 419 = the page's CSRF token belongs to a session that has expired (a tab left
                    // open longer than SESSION_LIFETIME). Until 16.10.2026 Remove / − / + in such a
                    // tab did nothing at all (Safari users keep tabs open for hours). Take a fresh
                    // token and send once more.
                    if (response.status === 419 && !retried) {
                        return refreshCsrfToken().then((token) =>
                            token ? send(token, true) : { status: response.status, json, retried }
                        );
                    }
                    return { status: response.status, json, retried };
                })
        );

    const meta = document.querySelector('meta[name="csrf-token"]');
    send(meta ? meta.getAttribute('content') : '', false)
        .then(({ status, json, retried }) => {
            // A refused request (419 still, 422 sold-out ready-now / bad count, 5xx) carries no
            // `data`: say so instead of leaving the button dead.
            if (status >= 400 && !(json && json.data)) {
                alert(formErrorMessage(status, json));
                return;
            }
            api_response(json);
            // The retry ran in a new session, so the basket on the page (rendered from the old
            // one) no longer matches the server: show the real one.
            if (retried && $type !== 'add') {
                window.location.reload();
            }
        })
        .catch(() => {
            console.error('Error adding product to basket.');
        });
}

document.addEventListener('change', function (e) {
    const target = e.target.closest('.js_count_basket_product');
    if (target) {
        //alert()
        const product = target.dataset.product;
        const item = target.dataset.item;
        const count = target.value; // Отримуємо value
        //alert(count)
        change_basket(product, item, count, 'change', 0)
    }
});

document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_delete_basket_product');
    if (target) {
        const product = target.dataset.product;
        const item = target.dataset.item;
        change_basket(product, item, 1, 'delete', 0)
    }
});

// NOTE: the old .js_begin_checkout click handler (gtag begin_checkout + delayed redirect)
// was removed. It never fired while gtag() wasn't global, and now that partials/ga4
// bootstraps gtag() on every page it would double-count: begin_checkout is fired once per
// checkout-page load from layouts/basket_checkout.blade.php, which covers the popup button,
// the cart-page button and direct navigation alike.

document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_favorite');
    if (target) {
        // Отримуємо CSRF-токен з мета-тега
        const csrfToken = document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute('content');

        const product = target.dataset.product;
        //alert(product)
        //change_basket(product,1,'delete',0)
        // Використовуємо fetch замість $.ajax
        fetch('/api/add_favorite', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken, // Додаємо CSRF-токен
            },
            body: JSON.stringify({ product: product }),
            cache: 'no-cache',
        })
            .then((response) => response.json())
            .then((responseData) => {
                api_response(responseData);
                // Confirmed ADD only (the heart toggles): partials/analytics turns this into
                // GA4 add_to_wishlist. A removal or a failed request dispatches nothing.
                if (responseData && responseData.favorite && responseData.favorite.added) {
                    document.dispatchEvent(new CustomEvent('fl:favorite-added', {
                        detail: { product: responseData.favorite.product, button: target },
                    }));
                }
            })
            .catch(() => {
                console.error('Error adding product to favorite.');
            })
            .finally(() => {
            });




    }
});


document.querySelectorAll('.close_popup').forEach(function (closeBtn) {
    closeBtn.addEventListener('click', function () {
        Fancybox.close(); // Закриваємо Fancybox
    });
});
// Вибираємо всі елементи з класом 'open-popup'
// document.querySelectorAll('.open-popup').forEach(function (button) {
//     button.addEventListener('click', function () {
//         // Отримуємо ID або селектор для модального вікна з атрибуту data-popup
//         const popupId = this.getAttribute('data-popup');
//         Fancybox.show([
//             {
//                 src: popupId, // Використовуємо ID модального вікна
//                 type: 'inline', // Тип контенту - вбудований
//                 options: {
//                     // Затримка перед видаленням попапа (аналог removalDelay)
//                     animated: true,
//                     animationEffect: 'fade', // Ефект анімації при відкритті
//                     animationDuration: 300, // Тривалість анімації
//                     on: {
//                         open: () => {
//                             // Додаємо клас до body при відкритті
//                             console.log(1313);
//                             document.body.classList.add('search-popup-open');
//                         },
//                         close: () => {
//                             // Видаляємо клас з body при закритті
//                             //document.body.classList.remove('search-popup-open');
//                         },
//                     },
//                 },
//             },
//         ]);
//     });
// });

document.addEventListener('click', function (event) {
    // Перевіряємо, чи клік був на елементі з класом .js_delete_profile
    if (event.target && event.target.classList.contains('js_add_one_form')) {

        var popupId = event.target.getAttribute('data-popup');
        var type = event.target.getAttribute('data-type');
        var $id = event.target.getAttribute('data-id');

        // Отримуємо CSRF-токен з мета-тега
        const csrfToken = document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute('content');

        // Використовуємо fetch замість $.ajax
        fetch('/api/open_profile_popup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken, // Додаємо CSRF-токен
            },
            body: JSON.stringify({ type: type, popupId: popupId, 'id': $id }),
            cache: 'no-cache',
        })
            .then((response) => response.json())
            .then((responseData) => {
                api_response(responseData);
                Fancybox.show(
                    [
                        {
                            src: popupId,
                            type: 'inline',
                        },
                    ],
                    {
                        animated: true,
                        animationEffect: 'fade',
                        animationDuration: 300,
                        mainClass: '',
                    }
                );
            })
            .catch(() => {
                console.error('Error adding product to favorite.');
            })
            .finally(() => {
            });

    }
});


/*
document.querySelectorAll('.js_add_one_form').forEach(function (button) {
    button.addEventListener('click', function () {
        //alert(777)

    });
});
/**/



document.addEventListener('click', function (event) {
    // Перевіряємо, чи клік був на елементі з класом .js_delete_profile
    if (event.target && event.target.classList.contains('js_delete_profile')) {
        var id = event.target.getAttribute('data-id');
        var type = event.target.getAttribute('data-type');
        // Отримуємо CSRF-токен з мета-тега
        const csrfToken = document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute('content');

        // Використовуємо fetch замість $.ajax
        fetch('/api/delete_profile_one', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken, // Додаємо CSRF-токен
            },
            body: JSON.stringify({ type: type, 'id': id }),
            cache: 'no-cache',
        })
            .then((response) => response.json())
            .then((responseData) => {
                api_response(responseData);
            })
            .catch(() => {
                console.error('Error adding product to favorite.');
            })
            .finally(() => {
            });




    }
});


document.querySelectorAll('.open-popup').forEach(function (button) {
    button.addEventListener('click', function () {
        //alert(777)
        var popupId = this.getAttribute('data-popup');
        var popupClass = this.getAttribute('data-popup-class');
        var $login_form = 0;
        if (this.classList.contains('open_login')) {
            document.getElementById('basket-popup').classList.add('login');
            //var $login_form = 1;
        } else if (popupId === '#basket-popup' && typeof window.flCartPopupOpen === 'function') {
            // M58 H41: the cart popup opened from the header cart icon.
            window.flCartPopupOpen();
        }
        if (this.classList.contains('review_item')) {
            var popupText = document.querySelector('#review_popup .popup_text'); // Знаходимо елемент
            if (popupText) {
                popupText.innerHTML = this.innerHTML; // Вставляємо вміст блоку
            }
        }
        if (this.classList.contains('js_pay_order')) {


            // Отримуємо значення атрибутів data-id та data-total
            var orderId = this.getAttribute('data-id');
            var orderTotal = this.getAttribute('data-total');

            // Вставляємо значення у відповідні блоки
            var payOrderModal = document.querySelector('#pay_order');
            if (payOrderModal) {
                // Вставляємо номер замовлення
                var orderNumberBlock = payOrderModal.querySelector('.order_number');
                if (orderNumberBlock) {
                    orderNumberBlock.textContent = orderId;
                }

                // Вставляємо загальну суму
                var orderTotalBlock = payOrderModal.querySelector('.order_total');
                if (orderTotalBlock) {
                    orderTotalBlock.textContent = orderTotal;
                }

                // Вставляємо ID замовлення в інпут
                var orderInput = payOrderModal.querySelector('input[name="order"]');
                if (orderInput) {
                    orderInput.value = orderId;
                }
            }




        }

        Fancybox.show(
            [
                {
                    src: popupId,
                    type: 'inline',
                },
            ],
            {
                animated: true,
                animationEffect: 'fade',
                animationDuration: 300,
                mainClass: popupClass || '',
                touch: false,
                dragToClose: false,
                on: {
                    done: () => {
                        if (window.openOpenedFilters) {
                            window.openOpenedFilters(); // Вызов из глобальной области
                        }
                    },
                },
                /*
                on: {
                    done: (fancybox, slide) => {
                        // Ця подія спрацьовує, коли Fancybox успішно відкрився
                        if ($login_form == 1) {
                            document.getElementById('basket-popup').classList.add('login');
                        }
                    },
                },
                /**/
                /*
                                 on: {
                                     open: () => {
                                         //document.body.classList.add('search-popup-open');
                                     },
                                     close: () => {
                                //         document.body.classList.remove('search-popup-open');
                                     },
                                 },
                        /**/
            }
        );
    });
});





document.addEventListener('click', function (e) {
    const target = e.target.closest('.js_change_parameter');
    if (target) {
        e.preventDefault();
        let hrefValue = target.getAttribute('href');
        // Перевіряємо, чи вже є "?" в href
        if (hrefValue.includes('?')) {
            hrefValue += '&ajax=1';
        } else {
            hrefValue += '?ajax=1';
        }
        //alert(hrefValue)
        /**/
        // Отримуємо CSRF-токен з мета-тега
        const csrfToken = document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute('content');

        // Використовуємо fetch замість $.ajax
        fetch(hrefValue, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken, // Додаємо CSRF-токен
            },
            body: JSON.stringify(),
            cache: 'no-cache',
        })
            .then((response) => response.json())
            .then((responseData) => {
                api_response(responseData);
            })
            .catch(() => {
            })
            .finally(() => {
            });
        /**/
    }

});

document.addEventListener("DOMContentLoaded", function () {
    let stars = document.querySelectorAll('.review_item .stars');
    stars.forEach(function (star) {
        const value = star.getAttribute('data-value');
        const spans = star.querySelectorAll('span');

        spans.forEach((span, index) => {
            if (index < value) {
                span.classList.add('active');
            } else {
                span.classList.remove('active');
            }
        });
    });
})





// document.querySelectorAll('.select_block').forEach((selectElement) => {
//     NiceSelect.bind(selectElement, {
//         searchable: false,
//         selectedtext: 'geselecteerd'
//     });
// });


/*
const popupId = '#basket_add_product';
const popupClass = '';
open_modal(popupId,popupClass);
/**/



document.addEventListener('DOMContentLoaded', () => {

    document.querySelectorAll('.name_1, .name_2').forEach(link => {
        link.addEventListener('click', event => {
            if (window.innerWidth < 993) {
                const closestMenu = link.closest('.menu_1') || link.closest('.menu_2');
                const innerMenu = closestMenu.querySelector('.inner_menu_1') || closestMenu.querySelector('.inner_menu_2');

                if (link.classList.contains('name_2')) {
                    const nextElement = link.nextElementSibling;
                    if (!nextElement || !nextElement.classList.contains('inner_menu_2')) {
                        event.preventDefault();
                        return;
                    }
                }

                if (innerMenu) {
                    event.preventDefault();
                    link.classList.toggle('open');
                    const parentMenuItem = link.closest('.menu_1')?.querySelector('.name_1.open');
                    if (link.classList.contains('name_2') && link.classList.contains('open')) {
                        parentMenuItem && parentMenuItem.classList.add('hide');
                    } else {
                        parentMenuItem && parentMenuItem.classList.remove('hide');
                    }
                }
            }

        });
    });

    // Обработчик кликов по menu_1 и menu_2
    document.querySelectorAll('.menu_1, .menu_2').forEach(menu => {
        menu.addEventListener('click', event => {
            if (window.innerWidth < 993) {
                event.stopPropagation(); // Останавливаем всплытие события
                const innerMenu = menu.querySelector('.inner_menu_1') || menu.querySelector('.inner_menu_2');

                if (innerMenu) {
                    const innerMenuOne = innerMenu.classList.contains('inner_menu_1');
                    const innerMenuTwo = innerMenu.classList.contains('inner_menu_2');
                    // Классы вместо инлайновых style.display — открытие/скрытие
                    // анимируется в CSS (.inner_menu_*.open, .menu_*.m-hidden).
                    const isVisible = innerMenu.classList.contains('open');

                    if (innerMenuOne) {
                        document.querySelectorAll('.menu_1').forEach(otherMenu => {
                            otherMenu.classList.remove('m-hidden');
                        });
                    }

                    if (innerMenuTwo) {
                        document.querySelectorAll('.menu_2').forEach(otherMenu => {
                            otherMenu.classList.remove('m-hidden');
                        });
                    }

                    // Если меню уже открыто, просто скрываем его
                    if (isVisible) {
                        innerMenu.classList.remove('open');
                    } else {
                        // Скрываем другие меню того же уровня
                        if (innerMenuOne) {
                            document.querySelectorAll('.menu_1').forEach(otherMenu => {
                                if (otherMenu !== menu) otherMenu.classList.add('m-hidden');
                            });
                        }

                        if (innerMenuTwo) {
                            document.querySelectorAll('.menu_2').forEach(otherMenu => {
                                if (otherMenu !== menu) otherMenu.classList.add('m-hidden');
                            });
                        }

                        // Показываем текущее меню
                        innerMenu.classList.add('open');
                    }

                }
                else {
                    const innerLink = event.target.closest('a').href;
                    window.location.href = innerLink;
                }
            }
        });
    });

    document.addEventListener('click', () => {
        if (window.innerWidth < 993) {
            document.querySelectorAll('.inner_menu_1, .inner_menu_2').forEach(innerMenu => {
                innerMenu.classList.remove('open');
            });

            document.querySelectorAll('.menu_1, .menu_2').forEach(menu => {
                menu.classList.remove('m-hidden');

            });
            document.querySelectorAll('.name_1, .name_2').forEach(name => {
                name.classList.remove('open', 'hide');
            });
        }
    });





    window.addEventListener('resize', () => {

        if (window.innerWidth > 993) {
            document.querySelectorAll('.inner_menu_1, .inner_menu_2').forEach(innerMenu => {
                innerMenu.classList.remove('open');
            });
            document.querySelectorAll('.menu_1, .menu_2').forEach(menu => {
                menu.classList.remove('m-hidden');

            });
            document.querySelectorAll('.name_1, .name_2').forEach(name => {
                name.classList.remove('open', 'hide');
            });
        }
    });
});





/*
document.addEventListener('click', function (event) {
    // Перевіряємо, чи клік був на елементі з класом selection_quantity
    if (event.target && event.target.classList.contains('selection_quantity')) {
        alert(2);
    }
});
/**/
/*
document.addEventListener('click', function (event) {
    // Масив селекторів, які потрібно перевірити
    var selectors = ['.selection_quantity .up', '.selection_quantity .down'];
    // Перевіряємо, чи клікнутий елемент відповідає хоча б одному селектору
    if (selectors.some(selector => event.target.matches(selector))) {






    }
});


// счетчик
document.querySelectorAll('.selection_quantity').forEach((block) => {

    const input = block.querySelector('.counter');
    block.addEventListener('click', function (e) {



        const elem = e.target;
        let count = parseInt(input.getAttribute('data-count'));

        if (elem.classList.contains('down')) {
            count = count === 1 ? count : count - 1;
        } else if (elem.classList.contains('up')) {
            count += 1;
        }

        input.value = count;
        input.setAttribute('value', count);
        input.setAttribute('data-count', count);

        // Вызываем событие change на input с классом .js_count_basket_product
        input.dispatchEvent(new Event('change', { bubbles: true }));
    });

    input.addEventListener('input', function () {
        let manualCount = parseInt(input.value);

        if (!isNaN(manualCount)) {
            input.setAttribute('data-count', manualCount);
            input.setAttribute('value', manualCount);

            // Вызываем событие change для совместимости с другим скриптом
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }
    });
});
/**/


document.addEventListener('click', function (event) {
    var selectors = ['.selection_quantity .up', '.selection_quantity .down'];

    if (selectors.some(selector => event.target.matches(selector))) {
        const elem = event.target;
        const block = elem.closest('.selection_quantity');
        const input = block.querySelector('.counter');

        let count = parseInt(input.getAttribute('data-count'));

        if (elem.classList.contains('down')) {
            count = count === 1 ? count : count - 1;
        } else if (elem.classList.contains('up')) {
            count += 1;
        }

        input.value = count;
        input.setAttribute('value', count);
        input.setAttribute('data-count', count);
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }
});


document.addEventListener("DOMContentLoaded", function () {
    // Отримуємо всі інпути з name="colour_scheme"
    const radioInputs = document.querySelectorAll("input[name='colour_scheme']");
    const galleryLink = document.querySelector(".product_slider .gallery_img");
    const galleryImage = document.querySelector(".product_slider img");

    if (radioInputs.length && galleryLink && galleryImage) {
        radioInputs.forEach(input => {
            input.addEventListener("change", function () {
                const newImgSrc = this.getAttribute("data-img");

                if (newImgSrc) {
                    /*
                    galleryLink.setAttribute("data-src", newImgSrc);
                    galleryImage.setAttribute("src", newImgSrc);
                    /**/
                }
            });
        });
    }
});



document.addEventListener('input', function (event) {
    if (event.target.matches('.selection_quantity .counter')) {
        let input = event.target;
        let manualCount = parseInt(input.value);

        if (!isNaN(manualCount)) {
            input.setAttribute('data-count', manualCount);
            input.setAttribute('value', manualCount);
            input.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
});

// галерея
// Guarded: the file must survive on a page that does not ship Fancybox — an
// uncaught ReferenceError here would kill every handler defined below it.
if (typeof Fancybox !== 'undefined') Fancybox.bind('.gallery_img', {
    mainClass: 'product_gallery',
    images: {
        initialSize: "cover",
    },
    Toolbar: {
        display: {
            right: ["close"],
        },
    },
    Thumbs: {
        type: "classic",
    },
    on: {
        "Carousel.ready": () => setTimeout(muteVideos, 200),
        "Carousel.change": () => setTimeout(muteVideos, 200),
    }
});
function muteVideos() {
    let videos = document.querySelectorAll("video.fancybox__html5video");
    videos.forEach((video) => {
        video.muted = true;
        video.volume = 0;
    });
}

//Диапазон цен
const sliders = document.querySelectorAll('.sliderMinMax');
/*
function numberFormat(value) {
    return isNaN(value) ? '' : new Intl.NumberFormat('ru-RU').format(value);
}
/**/
function numberFormat(value) {
    return isNaN(value) ? '' : new Intl.NumberFormat('en-US', { useGrouping: false }).format(value);
}

if (sliders.length) {
    let needUseJsFormFilterChange = 0;

    sliders.forEach((element, index) => {
        const fromToBlock = element.closest('.from_to_block');
        const fromTo = fromToBlock.querySelector('.from-to');
        const inputFrom = fromTo.querySelector('.price_from');
        const inputTo = fromTo.querySelector('.price_to');
        const formInput2 = fromTo.querySelector('.form_input2');
        const min = Number(inputFrom.dataset.min) || 0;
        const max = Number(inputTo.dataset.max) || 100;
        const startFrom = Number(inputFrom.dataset.value) || min;
        const startTo = Number(inputTo.dataset.value) || max;

        inputFrom.classList.add(`js_from_${index}`);
        inputTo.classList.add(`js_to_${index}`);

        noUiSlider.create(element, {
            start: [startFrom, startTo],
            connect: true,
            range: {
                min: min,
                max: max
            },
            step: 1,
            format: {
                from: value => parseInt(value) || 0,
                to: value => parseInt(value) || 0
            }
        });

        element.noUiSlider.on('update', (values) => {
            const valMin = values[0];
            const valMax = values[1];
            // console.log(`${valMin}-${valMax}`);
            inputFrom.value = numberFormat(valMin);
            inputTo.value = numberFormat(valMax);
            formInput2.value = `${valMin}-${valMax}`;
        });
        element.noUiSlider.on('start', () => {
            inputFrom.classList.add('active');
            inputTo.classList.add('active');

        });
        element.noUiSlider.on('end', () => {
            inputFrom.classList.remove('active');
            inputTo.classList.remove('active');

        });

        document.addEventListener('change', (event) => {
            if (event.target.matches(`.js_from_${index}, .js_to_${index}`)) {
                const from = Number(inputFrom.value.replace(/\s/g, '')) || min;
                const to = Number(inputTo.value.replace(/\s/g, '')) || max;
                element.noUiSlider.set([from, to]);
            }
        });
    });

    needUseJsFormFilterChange = 1;
}


/**
 * Cookie-banner choice saved before "Site statistics" (5) existed (28.09.2026),
 * migrated once. A choice without any optional category — "Decline all" ([]) or
 * "Save my choices" with everything optional off (["1"]: the disabled, always
 * checked "Required" box is saved too) — stays a refusal of everything optional,
 * so statistics stay OFF. Any other saved choice gets statistics ON, the default
 * for everyone. Pure: returns the new list, or null when nothing changes.
 */
function floMigrateCookieChoice(saved) {
    if (!Array.isArray(saved)) {
        return null;
    }
    const out = saved.map(String);
    const optional = out.filter((value) => value !== "1");
    if (optional.length === 0 || out.includes("5")) {
        return null;
    }
    return out.concat("5");
}

document.addEventListener("DOMContentLoaded", function () {
    const cookiesBlock = document.querySelector(".cookies_block");
    const cookiesPopup = document.querySelector(".cookies-popup");

    const acceptBtn = cookiesBlock.querySelector(".cookies_btn_all");
    const declineBtn = cookiesBlock.querySelector(".cookies_btn_decline");

    const acceptAllBtn = cookiesPopup.querySelector(".cookies_btn_all");
    const saveChoicesBtn = cookiesPopup.querySelector(".cookies_btn_save");
    const declineAllBtn = cookiesPopup.querySelector(".cookies_btn_decline");

    const cookieCheckboxes = cookiesPopup.querySelectorAll("input[name='cookies']");

    // Проверяем, есть ли сохраненные куки
    function getSavedCookies() {
        return JSON.parse(localStorage.getItem("cookiePreferences")) || null;
    }

    // "Site statistics" (5) — our own flo_src cookie, set by the SERVER without a
    // consent click (PECR Sch. A1 para 5) and ON by default. The server cannot read
    // localStorage, so switching it off is mirrored into the flo_nostat=1 cookie
    // (strictly necessary: it only stores this choice); SaveUtmParameters then
    // deletes flo_src and stops setting it. "Decline all" saves [] → statistics off.
    const STATS_ID = "5";
    const STATS_OPT_OUT = "flo_nostat";

    function syncStatsOptOut(settings) {
        const off = Array.isArray(settings) && !settings.map(String).includes(STATS_ID);
        const secure = window.location.protocol === "https:" ? ";Secure" : "";
        document.cookie = off
            ? STATS_OPT_OUT + "=1;path=/;max-age=31536000;SameSite=Lax" + secure
            : STATS_OPT_OUT + "=;path=/;max-age=0;SameSite=Lax" + secure;
    }

    // Choices saved before "5" existed (28.09.2026) — see floMigrateCookieChoice():
    // a refusal of everything optional ([] or ["1"]) keeps statistics OFF.
    function migrateSavedCookies(saved) {
        if (!Array.isArray(saved) || localStorage.getItem("cookiePreferencesV") === "2") {
            return saved;
        }
        let out = saved.map(String);
        const migrated = floMigrateCookieChoice(out);
        if (migrated !== null) {
            out = migrated;
            localStorage.setItem("cookiePreferences", JSON.stringify(out));
        }
        localStorage.setItem("cookiePreferencesV", "2");
        return out;
    }

    function saveCookies(settings) {
        localStorage.setItem("cookiePreferences", JSON.stringify(settings));
        localStorage.setItem("cookiePreferencesV", "2");
        // When the choice was made: the consent script in <head> (layouts/_template)
        // asks again once it is 12 months old and sets the old choice aside.
        localStorage.setItem("cookiePreferencesAt", String(Date.now()));
        localStorage.removeItem("cookiePreferencesStale");
        syncStatsOptOut(settings);
        // Google Consent Mode v2: mirror the banner choice to Google tags
        // (GTM-KXDZCMNV + gtag.js/GA4). The category → signal mapping lives in
        // ONE place — the inline consent-default script at the very top of
        // <head> in layouts/_template.blade.php — exposed as
        // window.flConsentSignals ("4"=analytics_storage, "3"=ad_storage/
        // ad_user_data/ad_personalization, "2"=personalization_storage).
        // Pushed as an arguments object (not a plain array): that is the only
        // form the gtag/GTM consent queue processes.
        if (typeof window.flConsentSignals === "function") {
            window.dataLayer = window.dataLayer || [];
            (function gtag() { dataLayer.push(arguments); })(
                "consent", "update", window.flConsentSignals(settings)
            );
        }
        // Awin MasterTag: same idea, its own channel. The tag only stops
        // writing/reading its `_aw_*` cookies once the advertiser declares a
        // consent state — see resources/views/partials/awin.blade.php, which
        // sets this before the tag loads. Repeating it here is what makes
        // "accept" take effect without a page reload. Guarded so we never
        // create the AWIN namespace on pages where the tag is not rendered.
        //
        // Once the tag has loaded, the choice goes through Awin's own
        // setAdvertiserConsentStatus() — their documented call for a choice
        // made after landing. Unlike a bare assignment it re-runs the tag, so
        // a visitor who came from an affiliate link and accepts on that same
        // page still gets the click stored. Before the tag has loaded, the
        // assignment is all there is, and the tag reads it when it runs.
        if (window.AWIN && window.AWIN.Tracking) {
            const awinGranted = Array.isArray(settings) && settings.indexOf("3") !== -1;
            const awinConsent = window.AWIN.Tracking.Consent;
            if (awinConsent && typeof awinConsent.setAdvertiserConsentStatus === "function") {
                awinConsent.setAdvertiserConsentStatus(awinGranted);
            } else {
                window.AWIN.Tracking.AdvertiserConsent = awinGranted;
            }
        }
        // Same choice, mirrored into the first-party cookie fl_consent so the
        // SERVER can honour it too — that is what gates our own optional cookies
        // (viewed_products). Defined next to flConsentSignals in the same inline
        // head script; absent on the crypto-payment layout, hence the guard.
        if (typeof window.flConsentPersist === "function") {
            window.flConsentPersist(settings);
        }
        // Microsoft Clarity (partials/clarity.blade.php): "Accept" starts the
        // recording on this same page with the consentv2 signal, opting out of
        // "4" erases its cookies. Absent when no project id is configured.
        if (typeof window.flClarity === "function") {
            window.flClarity(settings);
        }
    }

    function hideCookieBlock() {
        cookiesBlock.style.display = "none";
        cookiesPopup.style.display = "none";
    }

    function showCookieBlock() {
        cookiesBlock.style.display = "flex";
    }

    // Загружаем сохраненные настройки и показываем блок
    function prefillFromStaleChoice() {
        let stale = null;
        try {
            stale = JSON.parse(localStorage.getItem("cookiePreferencesStale"));
        } catch (e) {
            return;
        }
        if (!Array.isArray(stale)) {
            return;
        }
        const chosen = stale.map(String);
        cookieCheckboxes.forEach((checkbox) => {
            if (!checkbox.disabled) {
                checkbox.checked = chosen.includes(checkbox.value);
            }
        });
    }

    function loadCookies() {
        let savedCookies = null;
        try {
            savedCookies = migrateSavedCookies(getSavedCookies());
        } catch (e) {
            savedCookies = null;
        }
        if (Array.isArray(savedCookies)) {
            // Keep the server-readable signal in step with the stored choice.
            syncStatsOptOut(savedCookies);
        }
        if (!savedCookies) {
            // A choice older than 12 months was set aside by the consent script in
            // <head>: show the banner again with the old boxes pre-ticked. Nothing
            // optional runs until the visitor answers anew.
            prefillFromStaleChoice();
            showCookieBlock()
        } else {
            hideCookieBlock();
            cookieCheckboxes.forEach((checkbox) => {
                checkbox.checked = savedCookies.includes(checkbox.value);
            });
        }
    }

    // Обработчик принятия всех куки
    function acceptAllCookies() {
        const allCookies = Array.from(cookieCheckboxes).map((checkbox) => checkbox.value);
        saveCookies(allCookies);
        hideCookieBlock();
    }

    // Обработчик отклонения всех куки
    function declineAllCookies() {
        saveCookies([]);
        hideCookieBlock();
    }

    // Обработчик сохранения пользовательского выбора
    function saveSelectedCookies() {
        const selectedCookies = Array.from(cookieCheckboxes)
            .filter((checkbox) => checkbox.checked)
            .map((checkbox) => checkbox.value);

        saveCookies(selectedCookies);
        hideCookieBlock();
    }

    // Привязываем события к кнопкам
    acceptBtn.addEventListener("click", acceptAllCookies);
    declineBtn.addEventListener("click", declineAllCookies);

    acceptAllBtn.addEventListener("click", acceptAllCookies);
    saveChoicesBtn.addEventListener("click", saveSelectedCookies);
    declineAllBtn.addEventListener("click", declineAllCookies);

    // Загружаем настройки при загрузке страницы
    loadCookies();


    //календарь

    // /**/
    // const timeSlots = [
    //     '8am–9am',
    //     '9am–10am',
    //     '10am–11am',
    //     '11am–12pm',
    //     '12pm–1pm',
    //     '1pm–2pm',
    //     '2pm–3pm',
    //     '3pm–4pm',
    //     '4pm–5pm',
    //     '5pm–6pm'
    // ];
    // document.querySelectorAll('.date_input').forEach(input => {
    //     const wrapper = input.closest('.date_block');
    //     const timeSlotContainer = wrapper.querySelector('.time-slots');

    //     new AirDatepicker(input, {
    //         // inline: true,
    //         autoClose: true,
    //         minDate: new Date(),
    //         locale: {
    //             days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    //             daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    //             daysMin: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
    //             months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    //             monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    //             today: "Today",
    //             clear: "Clear",
    //             firstDay: 0
    //         },
    //         navTitles: {
    //             days: 'MMMM yyyy'
    //         },
    //         nextHtml: '<svg width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M1.99837 0.71811C1.62463 0.32692 0.999959 0.32692 0.626222 0.71811C0.275843 1.08485 0.275843 1.6623 0.626222 2.02904L5.37541 7L0.626221 11.971C0.275843 12.3377 0.275843 12.9152 0.626222 13.2819C0.999959 13.6731 1.62463 13.6731 1.99837 13.2819L8 7L1.99837 0.71811Z"/></svg>',
    //         prevHtml: '<svg width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M6.00163 0.71811C6.37537 0.32692 7.00004 0.32692 7.37378 0.71811C7.72416 1.08485 7.72416 1.6623 7.37378 2.02904L2.62459 7L7.37378 11.971C7.72416 12.3377 7.72416 12.9152 7.37378 13.2819C7.00004 13.6731 6.37537 13.6731 6.00163 13.2819L8.34742e-08 7L6.00163 0.71811Z"/></svg>',
    //         onSelect({ date, formattedDate, datepicker }) {
    //             if (date) {
    //                 datepicker.$el.value = formattedDate; // Записываем выбранную дату в input

    //                 var checkboxstore = document.querySelector('input[name="in_store"]');

    //                 if (1) {
    //                     renderTimeSlots(timeSlotContainer, input, formattedDate);
    //                     var firstTimeSlot = document.querySelector('.time-slots ul li');
    //                     if (firstTimeSlot) {
    //                         firstTimeSlot.click();
    //                     }
    //                 }

    //             }
    //         },
    //     });
    // });
    // /**/
    // if (typeof renderTimeSlots !== "function") {
    //     function renderTimeSlots(container, input, dateStr) {
    //         container.innerHTML = '';
    //         container.style.display = 'block';

    //         const ul = document.createElement('ul');
    //         var timeSlots = [
    //             '8am–9am',
    //             '9am–10am',
    //             '10am–11am',
    //             '11am–12pm',
    //             '12pm–1pm',
    //             '1pm–2pm',
    //             '2pm–3pm',
    //             '3pm–4pm',
    //             '4pm–5pm',
    //             '5pm–6pm'
    //         ];
    //         var wrapper = input.closest('.date_block');
    //         var timeSlotContainer = wrapper.querySelector('.time-slots');


    //         timeSlots.forEach(slot => {
    //             const li = document.createElement('li');
    //             li.textContent = slot;

    //             li.addEventListener('click', () => {
    //                 input.value = `${dateStr}, ${slot}`;
    //                 //container.style.display = 'none';

    //                 // Зняти клас active з усіх елементів
    //                 var allItems = li.parentElement.querySelectorAll('li');
    //                 allItems.forEach(item => item.classList.remove('active'));

    //                 // Додати клас active до поточного
    //                 li.classList.add('active');
    //             });

    //             ul.appendChild(li);
    //         });

    //         container.appendChild(ul);
    //     }
    // }



    // слайдер на мобилках
    var productSlider;
    var anythingSlider;
    function initSwiper() {
        // Pages without a slider do not ship Swiper; leaving early keeps the
        // resize/load handlers quiet instead of throwing on every event.
        if (typeof Swiper === 'undefined') return;

        var screenWidth = window.innerWidth;

        // Если ширина экрана меньше 992px, создаем слайдер
        if (screenWidth < 993 && !productSlider && !anythingSlider) {
            productSlider = new Swiper('.product_slider', {
                slidesPerView: 'auto',
                spaceBetween: 20,
                speed: 600,
                watchOverflow: true,
                watchSlidesVisibility: true,
                watchSlidesProgress: true,
            });
            // слайдер доп товаров
            anythingSlider = new Swiper('.anything_slider', {
                slidesPerView: 'auto',
                spaceBetween: 10,
                speed: 600,
                watchOverflow: true,
                watchSlidesVisibility: true,
                watchSlidesProgress: true,
                navigation: {
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev",
                },
            });
            // Если ширина экрана больше или равна 992px, уничтожаем слайдер
        } else if (screenWidth >= 993 && productSlider && anythingSlider) {
            productSlider.destroy(true, true);
            productSlider = null; // Чтобы можно было создать слайдер заново при уменьшении экрана
            anythingSlider.destroy(true, true);
            anythingSlider = null;
        }
    }

    window.addEventListener('load', initSwiper);
    window.addEventListener('resize', initSwiper);


    document.querySelectorAll('.langSelect').forEach((selectElement) => {
        if (typeof NiceSelect === 'undefined') return;

        NiceSelect.bind(selectElement, {
            searchable: false,
            selectedtext: 'geselecteerd'
        });
    });
});
