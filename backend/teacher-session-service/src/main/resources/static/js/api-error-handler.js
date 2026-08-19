/**
 * Global Front-End to Back-End API Error Handler & Interceptor
 * 
 * Intercepts fetch and XMLHttpRequest calls to detect errors (HTTP status >= 400 or network failure).
 * Throws browser alert() to FE and logs error details via console.error().
 */
(function () {
    // Helper function to handle and output errors
    function triggerFeBeError(context, message, details) {
        const fullMessage = `[FE -> BE Error] ${context}: ${message}`;
        console.error(fullMessage, details || '');
        alert(fullMessage);
    }

    // 1. Intercept window.fetch
    if (window.fetch) {
        const originalFetch = window.fetch;
        window.fetch = async function (...args) {
            try {
                const response = await originalFetch.apply(this, args);
                if (!response.ok) {
                    const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url || 'API');
                    let errorText = `HTTP ${response.status} (${response.statusText || 'Error'})`;
                    
                    try {
                        const clone = response.clone();
                        const data = await clone.json();
                        if (data && (data.message || data.error)) {
                            errorText += ` - ${data.message || data.error}`;
                        }
                    } catch (e) {
                        try {
                            const clone = response.clone();
                            const text = await clone.text();
                            if (text && text.length < 200) {
                                errorText += ` - ${text.trim()}`;
                            }
                        } catch (textErr) {}
                    }

                    triggerFeBeError(`Request to ${url} failed`, errorText, {
                        status: response.status,
                        statusText: response.statusText,
                        url: url
                    });
                }
                return response;
            } catch (networkError) {
                const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url || 'API');
                triggerFeBeError(`Network error while requesting ${url}`, networkError.message || networkError, networkError);
                throw networkError;
            }
        };
    }

    // 2. Patch XMLHttpRequest
    const originalXhrOpen = XMLHttpRequest.prototype.open;
    const originalXhrSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (method, url, ...rest) {
        this._reqMethod = method;
        this._reqUrl = url;
        return originalXhrOpen.apply(this, [method, url, ...rest]);
    };

    XMLHttpRequest.prototype.send = function (...args) {
        this.addEventListener('load', function () {
            if (this.status >= 400) {
                let errorText = `HTTP ${this.status} (${this.statusText || 'Error'})`;
                if (this.responseText && this.responseText.length < 200) {
                    errorText += ` - ${this.responseText.trim()}`;
                }
                triggerFeBeError(`XHR Request to ${this._reqUrl || 'endpoint'} failed`, errorText, {
                    status: this.status,
                    statusText: this.statusText,
                    url: this._reqUrl
                });
            }
        });

        this.addEventListener('error', function (e) {
            triggerFeBeError(`XHR Network error requesting ${this._reqUrl || 'endpoint'}`, 'Connection failed', e);
        });

        return originalXhrSend.apply(this, args);
    };

    // 3. Handle page-load server errors (URL parameters like ?error=...)
    document.addEventListener('DOMContentLoaded', function () {
        const urlParams = new URLSearchParams(window.location.search);
        const urlError = urlParams.get('error');
        if (urlError) {
            triggerFeBeError('Backend Error Notification', decodeURIComponent(urlError), { urlParam: urlError });
        }
    });
})();
