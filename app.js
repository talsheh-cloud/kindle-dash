var ICONS = {
"clear": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAAAAAAbPrZOAAADMUlEQVR42u3dwXbbMAxEUQEn///L7KbtImkdy5qBhvHjNg6pa4AymQh0reO9Wh+AAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGPNo+bhm1juNYRBgwYMCAAQMGDBgwYMCAAQMGDBgwYMD/aLXu7mB4uKsRrqNGvZeH66sXcEyKBcNdBK9jUlx/h7wvpSfFCu/1u/ScWOIVfCxNiTVexefwjFjklSw8JsQqr2al5RfLvKKlpVus86rW0l6x0CvbPDjFSq9ut+QTS73C7aFLrPUq98Mesdir3c7WU5dWX94lQac37d+/660e5EbIJaqT8+F8GLmKlcAdJA+B63+ymiaPgOuxqSbJA+B6glNjZD+4npTUjNgNPsMYIXeO98+rauMI19mQlT3GHeX9/draNMKvrfvLG+NO87r/XNRpXre447xmced5veIO9FrFxpvWuul37wBXUC8TYMFHqS2pOzGhnUndsQltCnGHBtgW4vYEeInes9pnDqe2jg2wKcREOO3GWjtEeIX1Q0oHZ6C8xw7OaEtOk9KAAc8ss1yLLSIM+Ie1jzOzc2yXngDOadfeeuYwc3jb2fpj5vAipQEDtoHVi339eZBEGDDgFxe79/ZkA+sXZIuUzgNXbkbrwSu8P1I6aLFlOXabCOeE2HOuuvVp2rhb9MG/S3NCvNUD4oInQ22lHp4Ir9SE9le1hCW0DXwxqY21S9anaSvPa35AvOK8xjn8sthbi+euaqkwr7ec9oXiWHs9rXW3dL441l8/bC6JP1flPlETb94Pn6pyHzkDgFMejEvMNznH43i7k1o+T+I3OIvnqfvW0IX0lGo9Bj34ceVG+NvT3F45MS34iLgnV8HnzsQLPgTQtOqPPebRtcsR14p3ulct7nivWNz5Xq24N/BKxb2DVynuLbxCce/h1Yl7E69M3Lt4VeLexisS9z5ejVjw9UOD9S6C4a5//dBofc/14eqmeqQ6biqF4sE0wIABAwYMGDBgwIABAwYMGDBgwIDDWy0iDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMDO9gssG8m16JHekgAAAABJRU5ErkJggg==",
"partly": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAAAAAAbPrZOAAAEL0lEQVR42u3d23KrMAxAUaTJ//+yzksm7enVliVZppuZPpUQViRfsA2IXX9r0wswYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDDhqeyQdV67rMiIMGDBgwIABAwYMGDBgwIAB99jEMnfffNj1CMslKd6cw66D5fkX7r3qxFNguzJOTV6H7pfSGeJa72wtHS8u9k43S9Hiau98OxwrLvc6Oh6R4nqvp6cVJ97gdXUto8Q7vL6+dIx4i9d58RAh3uN1d9vlx5OVD7+N4xDdwN9/UL5JiK3XSGlfKj8WggOvh53cRuRA8NcFV5qRw8DyA0sakaPA8kv91EYcBJbfOdJDHAKWofBJiyBHgIdj1yHIWuh97iOHg2fC1kAcNPNgwfs1Bk9e9NjuEGutd79Yi73bxVpXfnuUY10PcPEnt3Y8nKuiZWPAl8AOr+xO80fljxueKsVgid1bSsirETaP1r75V8U45qM4l+2Xdjk9zAuV1mi5k7F0kNms6Rrh0dEde+2aOl79aMJ97iTpea0lXhu+fLTsjpg/fUaKsGtMJ3cgKDPC4jt1e//hk8DuUcrUtH7M9I2sKDOflVdKba258fWect5on7b0Joq1pzdPnNMshbQsOc1TYi1tmz9fCA5aoJMyvql9vTliXTobSfWmiLmNp09C54RYW3sTxHrFF+LQBqV7O5xziSN9wJIelOAQr4xpmRQFOHI9X8IgXnSp+/C7Ls7K6Cpty7yn+AeANDLbkubELNL8iMy2iguv/6aiPHPTth5eS+p0jGSVFaf0545QySyvvUb2pboMb1uT85qjkNKUfpfHGxbLer4yCFyb0R+/3ApTevOyq/lpGc2pS4rFE7VIXEpvi/RcWmtUxWG707rm4qHFfQxT/T093zvXGdCA0rN/mfuEWMtqiyZi9WsbeQvKcDfvcIh1JZs7xXdUrDfxDp+L3sU72sXU+3gtK8J94zsSYk3ImtYhVrf30Dc16528IxMDepd8zonw28Cz/QmwdKcO5PT0Yx6t71tJElLaDpb6Kq3jvc6OR2u35AwAnNrZYiUe4NOKMBEGDBgwYMCAW/ajbxphI6UBzyaMEOFGdZaR0oBvU4hHrtWJ8K27WZf71SVtGyb7QxHOXYknhwbY/3KaQwO8svSwodeSwNZPPDx1TTt8ZojH1yY4I9xMPLEWw5vSrcQza092PV96Q4O0CLY24qr7lpqIZx+tuPjgku3i6RuJVspwA/H8jUTrz4jf2Ln2fP1aLZ3+JNmB0nsVvwV9V5C96/LPvJ124SkPAY9DLXr091e9jPrneHw+CSuyer8q9CVxlVv4K0hbmxdOuu5Vng2w4eBkdMipyvlLvuc2xrQAAwYMGDBgwIABAwYMGDBgwIABAwYMGDBgwIABAwYMGDBgwIABAwYMGDBgwIABAwYMGDBgwIAB12//AE5PDtB62OsUAAAAAElFTkSuQmCC",
"cloud": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAAAAAAbPrZOAAADdUlEQVR42u3d247bMAxFUR8i///L7EuLQYPW0Y0yxWy/DZDEWj6UkzgyR35912YXYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAdfcXpv2o7//fG5Zuny39WF1MFifHuCVwGp7mBcB606lx8hBYLVw9IQ5BKxmiLaTI8DqMmiveD1Y/ePXRvJq8ODY95EXgzU8bm0SWxLvn+fopIRnQ9oSsuXx7gl5XcJaEY/CM7ZU3t/P1wHgVdGEiy2XN15sybzhYsvmjRZbOm+w2PJ5Y8W2dIxXyldbDFbECD0sYkvpDRRb1gr0pCUd/Ek/HVhxYQQVteUtPk9Y0uHXJ9bvwdIGHPTKljvg9fuwvAHHvPYrecBve5k/BDPXtHSFX0fW8uBf2QNefaAt7wy+fX1pe8K7Avb/7FRjh1ueeAZ/PtS+u6Qf2dx9vMwse0X/zzw6l23Z9HoqZtUv6beY+0IeA0vKQe4PeeAsrQwV/TYaj0s4SbZvISsq4f3rqlZn3AVWPu3PuHw9WCm1nWLr9nrCnuMdVzibE1bWdDszthre9oytx+uJO+i3iq3HexXYrIy3MWJrPiGkz7dNbK3eE749rSlpnTV9NQs+ydtS1LXuPfT5kj6soD9HbLW8Ppnwgfkuv+Jxek1bsYB9OmEvFrFNvIcfGbEVDHgUrKviZuUC9vus6ONRvKI/JOxfN4e/CHxuRd+ftezLKpqSBvwtYBWdwiQMGDBgwIABh273HyFIGDDgmuAPFzuPPWeRMOATK3oYfOqVSx8Be82AS85hHwcX/H3JrlI1vWY1baWKblqYVingO7CfWdA+V9KqVdD3YL/KFXTreukyBd3y+7BKefm2dGzErQthWxamqZC3ba2l6niLzOGV9w+fEHHPQvbPCacXq2vhfkNJJxd33gnaMof95zge7207acX35p8r555P/W1n6azigRv1W5seZOwBMDSmY7s8jHYE6mhckok83gDpxE4tUw2BDuvFM//vA4/ptqR/v3NEg5e3ih0Fj3en9PljvXubOsxjjTx1pHUC/IB51ex5TQ3gwF8XVXKd//SXB8CAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBjwt2y/AAss0K1OMXKdAAAAAElFTkSuQmCC",
"fog": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAAAAAAbPrZOAAABK0lEQVR42u3cwQ2AIBBFQdbQf8trA3IAjBKYd9c42euPkeWsrgIMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAw8Wx19MP7+8nRhYGDgAwq/lwIGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGfq5r8hCrKtKFgYGBN83kARgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBi4UZ19wecziHRhYGDggzJ5AAYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgZuNDR5WOZvD+nCwMDAm2fyAAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwM/HY3Af4K3yyc/FEAAAAASUVORK5CYII=",
"rain": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAAAAAAbPrZOAAADyUlEQVR42u3d0a7aMBCE4YzF+7/y9qZVKVIPdrxrrzc/d1XTko8ZB5IYI7ue9WgXYMCAAQMGDBgwYMCAAQMGDBgwYMCAAQMGDBgwYMCAAT8S/Fr1RPrnT/vuSssWU3ezo8H68vdWCqyurawK+KdRu29ER4HV4dEOcxBYnRItF4eANaLQWnIAWMMALST7g3Vn57VM7A2+G9aykJ3BE0ktCtkXrKl91gpxy+P9/Q91Dng6oRViv0r7FDK81i2XNz5k3yseluK/WAKW285abMQtmzda3NJ5g8UtnzdW3BJ6Q8VciM8QcGTELaU3UNz8di9AnBEc+lFfSRMOScNyJhx89qqUCQdlYRkTDg444AkmLwAo9IROAZm/cgfs//LOJRwb8H9fUNs1hhcH/Pd5tSnh6IA/dk8eKScH/9QqWw6OOW0YMNvqMbzHe5lNjOUzLwDYH7PWgSXtNd8U3xzD2tjoz52w+IQ3hzsV8o2E18+8+bYvFglWHu0tcbs7eJOs0jR8t3EsYaVK91bG7YbXUq3BNZhxG38tsy05Fva2pHRtfhfLHZzWOyZuQ15LuoLegLgNea/zH62Gtz/iViRf3/fhU/osxzGc/5qAY8JnBGx9Ebc6hXY9Sp/ilQNYtUZxKxVwRzytTMCdsbRaAc+DdRV7tEoB97wVt4cF3JOwPa7SDwKf2GjNJnxSo41KAwb8Of6NhAEDBgwYMGDADicONRM2Kg0Y8PtwOOmiR8/JDgkDLvUuXOp2ac+78DewlQu42hg2D3Ct+0vtqtLpziuO7SoSsdf0Yas1gkemHtYI+DvYjhnAjpNaKh2oa9wuHZgd2a4CEY/MBu2d46Ei3v5pS8rtfdDpYcRX8TJHPPp1qoHZtKrgHZogrgLe7jGcUqwbXw/sPmjZ2zPkOjwP/t6ABdYnH3fobWnJEu7R3rGvxK/7+Ynezxo31qg4cA2AqYUmRpe12E5evrzUxnU8di0gtmOlFr/1D2WTT28bwFOrvJnLK77usW2ZRx2InQKvNfsNnNfsXpx2QVPVJoA7fpYGDBgwYMCAAQMGDBhwHFibttuXcO/NGO/tNp0e9t6N8d6OMbwUbJu22wDOf8ii0uUbHfCT2rkbTaWrN9oTfESjqXT1RjuCz2g0la7eaD/wIY2m0oVP/Un4CYcsN/AphywqXb7RTuBzGk2lqzfaB3xQo6l09Ua7gE9qNJWu3mgP8FGNfl6lXWYAqLOB3tttS7j3By+9t9uW8FNPDwEDBgwYMGDAgAEDBgwYMGDAgAEDBgwYMGDAgAEDBgwYcN7HLzGh+aLRXDNmAAAAAElFTkSuQmCC",
"snow": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAAAAAAbPrZOAAADyklEQVR42u3d0XLjIAyFYUuT939l7c3ubNqZNmAkJOTfd522Nl8O2AFjLHY9a9MLMGDAgAEDBgwYMGDAgAEDBgwYMGDAgAEDBgwYMGDAgB8Jfu06kHz5Ke+utNhmajY7Giwffm+twDL0V9YF/FurzWvRUWAZ8EiGOQgsgxLZLg4By4xC9pIDwDINkI1kf7DcKbxsE3uD74a1LWRn8EJSm0L2BctSmWWHWOt4//6jnANeTmiH2K9K+1TI8GqttbzxIfuOeFiJXWwBi1thLTZireaNFms5b7BY63ljxVrQGypmIL5CwJERa0lvoFj9ihcgrggO/aovRRMOScNqJhzce5WSCQdlYRUTDg444ACLAwAS2qGTgMxftQP2/3jXEo4N+McP1LLa8OaA/x9XkhKODvhb8cQj5eLg32qVbQfHdBsmzLa7Ded4L7OFtnzmAID9M8s+sIjkmm+Kb7ZhSazR3wth8Qknh7sU8o2E98+8+VQWiwRLHe0tsd5tvEVWaZq+2ziXsJRK91bGesNrpdbgmsxY5z/LakuOhV2WpFxtfheLO7isd06sU14ruoLehFinvNf5m/bwjkesTfL1vQ6fUp/FsQ3XHxNwTPiMgG0sYu1ToV3P0qd4xQEsvVqxtgp4IB5tE/BgLNor4HWwXM027RTwyKVYHxbwSML2uCr9IPCJNVpWEz6pRhtVGjDg7+3fSBgwYMCAAQMG7NBx6JmwUaUBA35vDicNeox0dkgYcKurcKvbpSNX4U9gaxdwtzZsHuBe95f06lKnB0cc9WoSsdf0YevVgmemHvYI+DPYjmnAjpNaOp2oe9wunZgdqVeDiGdmg47O8ZAm3vFpS1Lb+6DuYcSjeJUjnn2camI2rXTwTk0Qlwbe4TZcUiw3Hg8cPmnZ2xFqnZ4n3zdggdWnHnfqsrRlCfdo79wj8ftePzH6XePGGhUHrgGwtNDE7LIW6eTty0slruORtYBYxkotfusfii0e3hLAS6u8mcsnvm9LW+ZRDsQugfea/RrOa7UUpw1oSrcJ4I7fpQEDBgwYMGDAgAEDjuo8/NSBsrr7c+48eI93RYyfaYTXqc/ovT9vsDiPDXjvj7O0YyAekXjvj4QBAwb8ZbNffqqwPxJ2jcQK7s8/YXMunwV4ve88PKy3xGUJMGDAgAEDBgz4bXvlHDbvzQIpXy0zXzSnmd6MSV6a6c0Qc5beGnBCxCQMGDDguS1ogJ2E64AtM+CUhC3RmzUu/bDeEpclwIABAwYMGDBgwIABAwYMGDBgwIABAwYMGDBgwIABA96+/QH9/eqdrhfgKQAAAABJRU5ErkJggg==",
"storm": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAAAAAAbPrZOAAAEFklEQVR42u3d3W7cOgwEYA+R939l9qZFkwBtJIt/Isd3B+2p/e2Q9lqWtdBn1iYPwQQTTDDBBBNMMMEEE0wwwQQTTDDBBBNMMMEEE0yw1fYRtSN8+a+8BzzQYGo22xuMH/5cW4Gx9Le0C/h/XZvX0V5gLHiQYXYCY1GCcLELGDsKxJIdwNgGIJBsD8abg0eY2Br8NqywkI3BB0kFhWwLxtExI0Isdby//0fcAz5OKEJsV9I2Bele1lLL6x+y7YiHlvgnQsAwO1j1jViqeb3FUs7rLJZ6Xl+xFPS6ijkQXyFgz4ilpNdRLHaH5yCuCHb9qo+iCbukoTUTdr57RcmEnbLQigk7B+ywg8MBALje0MEh84/aAdt/vGcJ+wb8zw9Us3o4OOC/+0VSwt4Bfzs8WKRcHPy/qtJwsM9tw4ZZo3s4x/uoHvTynQMA+seMODCAXPNL8cseRmJFfz8I9U84OdyjkF8kHD/z5qdjUU8w6mhfieVt8xZZ8GT7aeNewiiV7quM5YVXSy1ns5mx7H+W1VbvcbssoVw1fxbDHFzWuyeWLa8WXYxqQyxb3uf+TXp41yOWJvnaXodvqWcY9nD9MQHDhO8IWNcilj4FbXqWvsULAzB6dbG0CnghHmkT8GIs0ivgczCeZpt0CnjlUizDAl5JWMeV9CDwjRWN04RvqmhlSRNM8Pf+VyZMMMEEE0wwwQQb3Dj0TFhZ0gQT/Lkdbhr0WLnZYcIEt7oKt3pcunIV/gms7QLu1sNqAe71fEmeLjW9OOIoT5OIraYPa68O3pl62CPgn8F6TQMbTmrpdKLu8bh0Y3akPA0i3pkNujrHA02869OWUNs76PbQ41W8yhHvvk61MZsWHbxbE8TRwLvcwyXFePF64PJJSz/todbpefP3BtSxfOpxty5LIUu4e3v3XomP+/mJ1e8aL9aouHANgKOFJnaXtUgnhy8vlbiOR9YCYhkrtditfwg93L0mgI9WeVOTTzxuS1vmERdij8CxZrvG+Tg9itsGNJG95ln0/iXZG77JMG8mOKf7OYunecB5YAxLOO02U2blmwVO/HrGs3TzgFPAGJZwyk+HJ4IxsIdHgTEMjGEJY1hJY2APf9m0ObjCCKcM80YO06JEocswbxy4iLfeV8tbfjT9ihNWILhKQUeB63hjwIW8tU5a2qSHUcgbAa41RyBtBgCSbp1kmLfOSSuq0mSYt8rTw7gziczKlwPxORWtz6yE9ZkF1v4ljTxvfsKjJpdOOUunTgGQWQXNh2mxFa1DejjTy1k83QNOBOuQhLPfx5VZ+aaB814Py5mYlvg6HG8eehd0ztRDHZawDitpndTDyF/mhWfp3gUdPptWhyWsw0paB/YwwQQTTDDBBBNMMMEEE0wwwQQTTDDB5tsvUhH3nkFHCG4AAAAASUVORK5CYII="
};
/* Weather & Calendar for Kindle (Mesquite / old WebKit): ES5 only, no arrow functions, no let/const, no fetch. */
var App = (function () {
    var DATA_URL = "https://talsheh-cloud.github.io/kindle-dash/740b80ebe603166aa07e8a52/data.js";
    var STALE_MS = 6 * 60 * 60 * 1000;   // re-download data when it is older than 6 hours

    var DAYS_LONG = ["יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "שבת"];
    var DAYS_SHORT = ["יום א'", "יום ב'", "יום ג'", "יום ד'", "יום ה'", "יום ו'", "שבת"];
    var MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

    var data = null;
    var selected = 0;
    var lastLoad = 0;
    var loading = false;

    function $(id) { return document.getElementById(id); }
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function parseDate(s) { var p = s.split("-"); return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)); }

    function wmo(c) {
        if (c === 0) { return ["clear", "בהיר"]; }
        if (c === 1) { return ["clear", "בהיר ברובו"]; }
        if (c === 2) { return ["partly", "מעונן חלקית"]; }
        if (c === 3) { return ["cloud", "מעונן"]; }
        if (c === 45 || c === 48) { return ["fog", "ערפל"]; }
        if (c >= 51 && c <= 57) { return ["rain", "טפטוף"]; }
        if (c === 65 || c === 67 || c === 82) { return ["rain", "גשם חזק"]; }
        if ((c >= 61 && c <= 66) || c === 80 || c === 81) { return ["rain", "גשם"]; }
        if ((c >= 71 && c <= 77) || c === 85 || c === 86) { return ["snow", "שלג"]; }
        if (c >= 95) { return ["storm", "סופת רעמים"]; }
        return ["cloud", "מעונן"];
    }

    function aqiLabel(v) {
        if (v === null || v === undefined) { return "—"; }
        if (v <= 20) { return "טוב מאוד"; }
        if (v <= 40) { return "טוב"; }
        if (v <= 60) { return "בינוני"; }
        if (v <= 80) { return "גרוע"; }
        if (v <= 100) { return "גרוע מאוד"; }
        return "מסוכן";
    }

    function fit() {
        var w = window.innerWidth || document.documentElement.clientWidth || 600;
        document.body.style.fontSize = Math.round(w / 29) + "px";
    }

    /* ---------- date (the time itself is shown by the Kindle status bar) ---------- */
    function showDate() {
        var d = new Date();
        $("date").innerHTML = DAYS_LONG[d.getDay()];
        $("date2").innerHTML = d.getDate() + " ב" + MONTHS[d.getMonth()] + " " + d.getFullYear();
    }

    /* data.days[0] must be today; drop past days if the data file is older than today */
    function normalize() {
        if (!data || !data.days) { return; }
        var t = new Date();
        var key = t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate());
        var i;
        for (i = 0; i < data.days.length; i++) {
            if (data.days[i].date === key) { break; }
        }
        if (i > 0 && i < data.days.length) {
            data.days = data.days.slice(i);
            data.now = null;   // current conditions are too old, use the daily forecast instead
        }
    }

    /* ---------- rendering ---------- */
    function tabsHtml() {
        var h = '<table class="tabs"><tr>';
        var i, d, wd, label;
        for (i = 0; i < data.days.length; i++) {
            d = parseDate(data.days[i].date);
            wd = d.getDay();
            label = i === 0 ? "היום" : (i === 1 ? "מחר" : DAYS_SHORT[wd]);
            h += '<td class="' + (i === selected ? "sel" : "") + '" onclick="App.select(' + i + ')">' +
                '<div class="tl">' + label + '</div><div class="td2">' + d.getDate() + "/" + (d.getMonth() + 1) + "</div></td>";
        }
        return h + "</tr></table>";
    }

    function heroHtml(day, idx) {
        var k, desc, big, sub;
        if (idx === 0 && data.now) {
            k = wmo(data.now.code);
            big = data.now.temp + "°";
            sub = "מרגיש כמו " + data.now.feels + "° &nbsp;|&nbsp; גבוה " + day.tmax + "° נמוך " + day.tmin + "°";
            desc = k[1];
        } else {
            k = wmo(day.code);
            big = day.tmax + "°";
            sub = "מינימום " + day.tmin + "°";
            desc = k[1];
        }
        var img = (typeof ICONS !== "undefined" && ICONS[k[0]]) ? '<img src="' + ICONS[k[0]] + '" alt="">' : "";
        return '<table class="hero"><tr><td class="heroin"><div class="temp">' + big + '</div><div class="desc">' + desc +
            '</div><div class="sub">' + sub + '</div></td><td class="heroicon">' + img + "</td></tr></table>";
    }

    function statsHtml(day) {
        function cell(v, l) { return '<td><div class="sv">' + v + '</div><div class="sl">' + l + "</div></td>"; }
        return '<table class="stats"><tr>' + cell(day.rain + "%", "סיכוי לגשם") + cell(day.uv, "UV") +
            cell(day.sunrise, "זריחה") + cell(day.sunset, "שקיעה") + "</tr></table>";
    }

    function lineHtml(day, idx) {
        var s = "איכות אוויר: " + aqiLabel(day.aqi) + (day.aqi !== null && day.aqi !== undefined ? " (" + day.aqi + ")" : "");
        if (idx === 0 && data.now) {
            s += " &nbsp;·&nbsp; לחות " + data.now.hum + "% &nbsp;·&nbsp; רוח " + data.now.wind + " km/h";
        }
        return '<div class="line">' + s + "</div>";
    }

    function hourlyHtml(day, idx) {
        var nowH = new Date().getHours();
        var i, p, hgt, cls, h2;
        var out = '<div class="sec">סיכוי לגשם וטמפרטורה לפי שעה</div><table class="bars" dir="ltr"><tr>';
        for (i = 0; i < 24; i++) {
            p = (day.hourly[i] && day.hourly[i].p) || 0;
            hgt = Math.max(0.08, p / 100 * 4.8);
            cls = "bar" + (p >= 50 ? " hi" : "") + (idx === 0 && i < nowH ? " past" : "");
            out += '<td><div class="' + cls + '" style="height:' + hgt + 'em"></div></td>';
        }
        out += '</tr></table><table class="hl" dir="ltr"><tr>';
        for (i = 0; i < 24; i += 3) {
            h2 = day.hourly[i] || { t: 0 };
            out += '<td><span class="hh">' + pad(i) + ":00</span><br><b>" + h2.t + "°</b></td>";
        }
        return out + "</tr></table>";
    }

    function eventsHtml(day) {
        var out = '<div class="sec">לוח שנה וחגים</div><table class="cal">';
        var i, e, st = data.calendar ? data.calendar.status : "ok";
        if (st === "error") {
            out += '<tr><td class="cn" colspan="2"><span class="small">שגיאת לוח שנה: ' + esc(data.calendar.msg || "") + "</span></td></tr>";
        }
        if (!day.events || !day.events.length) {
            return out + '<tr><td class="cn" colspan="2">אין אירועים</td></tr></table>';
        }
        for (i = 0; i < day.events.length && i < 9; i++) {
            e = day.events[i];
            out += '<tr><td class="ct">' + (e.holiday ? "חג" : (e.allday ? "כל היום" : e.time)) + '</td><td class="cn">' +
                (e.holiday ? "<b>" + esc(e.title) + "</b>" : esc(e.title)) + "</td></tr>";
        }
        if (day.events.length > 9) { out += '<tr><td></td><td class="cn">+' + (day.events.length - 9) + " נוספים</td></tr>"; }
        return out + "</table>";
    }

    function render() {
        var el = $("main");
        normalize();
        if (!data) {
            el.innerHTML = '<p class="msg">אין נתונים. בדוק חיבור Wi-Fi ופתח את האפליקציה שוב.</p>';
            return;
        }
        $("city").innerHTML = esc(data.city || "");
        var gen = (data.generated || "").replace("T", " ");
        $("updated").innerHTML = "עודכן " + gen.substr(11, 5) + " (" + gen.substr(8, 2) + "/" + gen.substr(5, 2) + ")";
        if (selected >= data.days.length) { selected = 0; }
        var day = data.days[selected];
        el.innerHTML = tabsHtml() + heroHtml(day, selected) + statsHtml(day) + lineHtml(day, selected) +
            hourlyHtml(day, selected) + eventsHtml(day);
    }

    /* ---------- data loading (script tag, so no CORS issues) ---------- */
    function loadFromCache() {
        try {
            var s = window.localStorage.getItem("dash-data");
            if (s) { data = JSON.parse(s); }
        } catch (e) { /* ignore */ }
    }

    function load(cb) {
        var done = false;
        var s = document.createElement("script");
        loading = true;
        function finish(ok) {
            if (done) { return; }
            done = true;
            loading = false;
            if (ok && window.DASH) {
                data = window.DASH;
                lastLoad = new Date().getTime();
                try { window.localStorage.setItem("dash-data", JSON.stringify(data)); } catch (e) { /* ignore */ }
            } else if (!data) {
                loadFromCache();
            }
            cb();
        }
        s.onload = function () { finish(true); };
        s.onerror = function () { finish(false); };
        window.setTimeout(function () { finish(false); }, 25000);
        s.src = DATA_URL + "?t=" + new Date().getTime();
        document.getElementsByTagName("head")[0].appendChild(s);
    }

    /* ---------- public ---------- */
    function ensureFresh() {
        if (!loading && new Date().getTime() - lastLoad > STALE_MS) { load(render); }
    }

    function refresh() {
        if (loading) { return; }
        var u = $("updated");
        var old = u.innerHTML;
        u.innerHTML = "מרענן...";
        window.DASH = null;
        load(function () {
            render();
            if (!window.DASH) { $("updated").innerHTML = "אין חיבור - " + $("updated").innerHTML; }
        });
    }

    function select(i) {
        selected = i;
        showDate();
        render();
        ensureFresh();
    }

    function buildShell() {
        document.body.innerHTML =
            '<table class="top"><tr>' +
            '<td class="topr"><div id="date" class="dayname"></div><div id="date2" class="date"></div></td>' +
            '<td class="topl"><div id="city" class="city"></div><div id="updated" class="small"></div>' +
            '<div class="rbtn" onclick="App.refresh()">&#8635; \u05e8\u05e2\u05e0\u05df</div></td>' +
            '</tr></table><div id="main"><p class="msg">...</p></div>';
    }

    function init() {
        buildShell();
        fit();
        showDate();
        loadFromCache();
        if (data) { render(); }
        load(render);
        // timers pause while the Kindle sleeps; the first tick after waking refreshes stale data
        window.setInterval(function () { showDate(); ensureFresh(); }, 60 * 1000);
        window.onresize = function () { fit(); };
    }

    return { init: init, select: select, refresh: refresh };
})();
