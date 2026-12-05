//console.log("Hello, {0}!".format("World"))
String.prototype.format = function () {
    a = this;
    for (k in arguments) {
        a = a.replace("{" + k + "}", arguments[k])
    }
    return a
}

String.prototype.replaceAll = function (s1, s2) {
    RegExp.quote = function (str) {
        return str.replace(/([.?*+^$[\]\\(){}|-])/g, "\\$1");
    };
    return this.replace(new RegExp(RegExp.quote(s1), "gm"), s2);
}

Array.prototype.remove = function (val) {
    var index = this.indexOf(val);
    if (index > -1) {
        this.splice(index, 1);
    }
};

// 对Date的扩展，将 Date 转化为指定格式的String
// 月(M)、日(d)、小时(h)、分(m)、秒(s)、季度(q) 可以用 1-2 个占位符，
// 年(y)可以用 1-4 个占位符，毫秒(S)只能用 1 个占位符(是 1-3 位的数字)
Date.prototype.Format = function (fmt) { //author: meizz
    var o = {
        "M+": this.getMonth() + 1, //月份
        "d+": this.getDate(), //日
        "H+": this.getHours(), //小时
        "m+": this.getMinutes(), //分
        "s+": this.getSeconds(), //秒
        "q+": Math.floor((this.getMonth() + 3) / 3), //季度
        "S": this.getMilliseconds() //毫秒
    };
    if (/(y+)/.test(fmt)) fmt = fmt.replace(RegExp.$1, (this.getFullYear() + "").substr(4 - RegExp.$1.length));
    for (var k in o)
        if (new RegExp("(" + k + ")").test(fmt)) fmt = fmt.replace(RegExp.$1, (RegExp.$1.length == 1) ? (o[k]) : (("00" + o[k]).substr(("" + o[k]).length)));
    return fmt;
}

// 自动 iframe 100% 高度
function iframeFullHeight(iframeId, headerHeight, footerHeight) {
    var _winowHeight = $(window.top.document).height(); //获取窗口高度
    var _headerHeight = isNull(headerHeight) ? 80 : headerHeight;
    var _footerHeight = isNull(footerHeight) ? 30 : footerHeight;
    console.log("_winowHeight[" + _winowHeight + "] - _headerHeight[" + _headerHeight + "] - _footerHeight[" + _footerHeight +"]:", _winowHeight - _headerHeight - _footerHeight)
    $(iframeId).css('min-height', (_winowHeight - _headerHeight - _footerHeight) + 'px');
 }

// 键值类
function KeyValue(key, value) {
    this.Key = key;
    this.Value = value
}

// 格式化 JSON 日期
function parseDate(jsonDate) {

    var d = new Date();
    try {
        d = eval('new ' + (jsonDate.replace(/\//g, '')));
    }
    catch (e) {
        console.log("parseDate", jsonDate)
    }

    return d;
}

// 唯一ID
function uuid(len, radix) {
    var chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('');
    var uuid = [], i;
    radix = radix || chars.length;

    if (len) {
        // Compact form
        for (i = 0; i < len; i++) uuid[i] = chars[0 | Math.random() * radix];
    } else {
        // rfc4122, version 4 form
        var r;

        // rfc4122 requires these characters
        uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-';
        uuid[14] = '4';

        // Fill in random data.  At i==19 set the high bits of clock sequence as
        // per rfc4122, sec. 4.1.5
        for (i = 0; i < 36; i++) {
            if (!uuid[i]) {
                r = 0 | Math.random() * 16;
                uuid[i] = chars[(i == 19) ? (r & 0x3) | 0x8 : r];
            }
        }
    }

    return uuid.join('');
}



// 比较日期
function compareDate(dateTime1, dateTime2) {
    var formatDate1 = new Date(dateTime1);
    var formatDate2 = new Date(dateTime2);
    if (formatDate1 > formatDate2) {
        return formatDate1;
    }
    else {
        return formatDate2;
    }
}

// EXCEL AZ 
function getAZWord(index) {
    var ordA = 'A'.charCodeAt(0);
    var ordZ = 'Z'.charCodeAt(0);
    var len = ordZ - ordA + 1;
    var s = "";
    while (index >= 0) {
        s = String.fromCharCode(index % len + ordA) + s;
        index = Math.floor(index / len) - 1;
    }
    return s;
}

function showLoading(flag, force, gifSource) {
    if (isNull(gifSource)) {
        gifSource = "/images/loading.gif";
    }
    var style1 = 'position: fixed;z-index: 9999;width: 100%; height: 100%; top: 0; left: 0%; text-align: center; font-size: 0.9rem; color: #595758; background: rgba(0,0,0,0.8);';
    var style2 = ' position: absolute;top:0;left:0;bottom:0;right:0;width:150px;height:50px;margin:auto;'
    var loadingImg = '<img src=' + gifSource +' alt="loading.." style="vertical-align:middle" class="img-responsive center-block align-self-center mx-auto" />';
    var loading = '<div  id="loading" style="' + style1 + '"> <div style="' + style2 + '">' + loadingImg + '  数据加载中...</div></div>  ';;

    if (flag) {
        $("body").data("LOADING-DEPTH", toInt($("body").data("LOADING-DEPTH")) + 1);
        if (jQuery("#loading").length > 0) {
            jQuery("#loading").fadeIn();
        }
        else {
            jQuery("body").append(loading);
        }
    }
    else {
        $("body").data("LOADING-DEPTH", toInt($("body").data("LOADING-DEPTH")) - 1);
        if ($("body").data("LOADING-DEPTH") < 0) {
            $("body").data("LOADING-DEPTH", 0);
        }
        if (!isNull(force) && force || toInt($("body").data("LOADING-DEPTH")) - 1 <= 0) {
            $("body").data("LOADING-DEPTH", 0);
            jQuery("#loading").fadeOut(5);
        }
    }
}

function showToast(title, content) {
    showLoading(false);
    jQuery.toast({
        title: title,
        content: content,
        type: 'info',
        delay: 3000,
        pause_on_hover: false
    });
}

function showMessage(title, content) {
    showLoading(false, true)
    //显示提示
    //function showMessage(title, content) {
    //    jQuery.toast({
    //        title: title,
    //        content: content,
    //        type: 'info',
    //        delay: 3000,
    //        pause_on_hover: false
    //    });
    //}
    //alert(title + "," + content)
    if (isNull(content)) {
        Modal.alert(
            {
                title: "Info",
                msg: title
            })
    }
    else {
        jQuery.toast({
            title: title,
            content: content,
            type: 'info',
            delay: 3000,
            pause_on_hover: false
        });
    }
    showLoading(false);
}

function focusIt(obj) {
    setTimeout(function () {
        jQuery(obj).focus();
    }, 1000)
}

function isNull(s, defaultValue) {
    if (typeof (s) == 'undefined' || s == null || s == '' || s == 'null' || s == 'undefined' || (typeof (s) === "number" && isNaN(s))) {
        if (!(typeof (defaultValue) == 'undefined' || defaultValue == null || defaultValue == '' || defaultValue == 'null' || (typeof (s) === "number" && isNaN(s)))) {
            return defaultValue
        } 
        return true;
    }
    else {
        return false;
    }
}

// 转整
function toInt(s) {
    if (isNull(s)) {
        return 0;
    }
    else {
        try {
            return Number(s);
        } catch (e) {
            return 0;
        }
    }
    return 0;
}
// 转字符串
function toString(s, defaultValue) {
    if (isNull(s)) {
        if (!isNull(defaultValue)) {
            return defaultValue;
        }
        return '';
    }
    else {
        return s + '';
    }
}

function getPrefixString(index, prefixStr) {
    var result = "";
    if (isNull(prefixStr))
        prefixStr = '--';
    for (i = 0; i < index; i++) {
        result += prefixStr;
    }
    return result;
}

function isValidateChar(str) {
    str = str.toLowerCase();
    var word = "abcdefghijklmnopqrstuvwxyz1234567890-.";
    for (i = 0; i < str.length; i++) {
        if (word.indexOf(str.substr(i, 1)) < 0) {
            return false;
        }
    }
    return true;
}

function goDetail(url) {
    location.href = url;//;
}

function refrashValidateCode() {
    var str = '/ValidateCode.aspx?rnd=' + Math.random();
    document.getElementById('ValidateCodeImg').src = str
}

function errImg(obj, width, height) {
    jQuery(obj).find('img').each(function () {
        var error = false;
        if (!this.complete) {
            error = true;
        }

        if (typeof this.naturalWidth != "undefined" && this.naturalWidth == 0) {
            error = true;
        }

        if (error) {
            jQuery(this).bind('error.replaceSrc', function () {
                if (jQuery(this).attr("id") != "ValidateCodeImg") {
                    this.src = TemplateFilePath + "/Template/cn/images/spacer.gif";
                    jQuery(this).css({
                        "width": jQuery(this).attr("width"),
                        "height": "auto"
                    })
                    return;
                }
                jQuery(this).unbind('error.replaceSrc');
            }).trigger('load');
        }
        var w = jQuery(this).attr("width")
        var h = jQuery(this).attr("height")
        if (typeof (width) != 'undefined' && width != '')
            drawImage(this, width, height);

        if (typeof (w) != 'undefined' && w != '')
            drawImage(this, w, h);

    });
}

// 调整图片大小
function drawImage(ImgD, FitWidth, FitHeight) {
    if (typeof (FitWidth) == 'undefined' || FitWidth == '' || FitWidth == 0) {
        return;
    }
    if (jQuery(ImgD).width() > FitWidth || jQuery(ImgD).height() > FitHeight) {
        ww = jQuery(ImgD).width()
        hh = jQuery(ImgD).height()

        w = jQuery(ImgD).width() / FitWidth;
        h = jQuery(ImgD).height() / FitHeight;

        if (w > h) {//比值比较大==>宽比高大
            //定下宽度为width的宽度
            jQuery(ImgD).width(FitWidth);
            //以下为计算高度
            jQuery(ImgD).height(hh / w);
        } else {//高比宽大
            //定下宽度为height高度
            jQuery(ImgD).height(FitHeight);
            //以下为计算高度
            jQuery(ImgD).width(ww / h);
        }
    }
    jQuery(ImgD).show();
}

// 获取地址栏参数
function getQueryString(name, url) {
    var result = ""
    if (isNull(url)) {
        url = location.href;
    }
    if (url != "" && url != undefined && url.indexOf("?") > 0) {
        var arr1 = url.split("?");
        if (arr1.length > 1) {
            var arr2 = arr1[1].split("&");
            for (i = 0; i < arr2.length; i++) {
                var res = arr2[i].split("=")
                if (res.length > 1 && res[0].toLowerCase() == name.toLowerCase()) {
                    result = res[1].replace('#', '');
                    break;
                }
            }
        }
    }
    return result;

    //function GetQueryString(name) {
    //    var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
    //    var r = window.location.search.substr(1).match(reg);
    //    if (r != null) return unescape(r[2]); return null;
    //}

    //(function (jQuery) {
    //    jQuery.getUrlParam
    //        = function (name, options) {
    //            var reg
    //                = new RegExp("(^|&)" +
    //                    name + "=([^&]*)(&|$)");
    //            var r = window.location.search.substr(1).match(reg);
    //            if (r != null)
    //                if (options == "unescape")
    //                    return unescape(r[2]);
    //                else {
    //                    return (r[2]);
    //                }
    //            return null;
    //        }
    //})(jQuery);
}

// 提交评论
// articleId 文章 id (不可为空）
// parentId 回复ID (可以为空)
// comment 评论内容 (不可为空）
function ajax_submit(param, action, callback) {
    //var param = "'ArticleID':'" + articleId + "','ParentId':'" + parentId + "','Comments':'" + comments + "','ParentMemberId':'" + parentMemberid + "'";
    jQuery.ajax({
        type: "POST",
        url: action,
        contentType: "application/json;charset=utf-8", //WebService 会返回Json类型
        dataType: "json",
        data: "{" + param + "}",
        beforeSend: function (x) {
            x.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            //x.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
        },
        success: function (json) {
            //console.log(json)
            callback(json);
        },
        error: function (x, e) {
            console.log(action);
            console.log(param)
            console.log(x);
            console.log(e);
            //document.getElementById("ttextarea").value = x.responseText
            alert('异常:' + x + e)
        },
        complete: function (x) {
            //document.getElementById("ttextarea").value = x.responseText
            //alert(0)
        }
    });
}

// ajax
function ajax_submit_form(param, url, callback, isShowLoading, isDownload) {
    if (!isNull(isShowLoading) && isShowLoading) {
        showLoading(true);
    }
    if (!isNull(isDownload) && isDownload) {
        var downloadUrl = url + "?" + JSON.stringify(param).replaceAll("\"", "").replaceAll(",", "&").replaceAll("{", "").replaceAll("}", "").replaceAll(":", "=")
        if ($("#__download_iframe").length <= 0) {
            $("body").append("<iframe id='__download_iframe' width='0px' height='0px'></iframe>")
        }
        $("#__download_iframe").attr("src", downloadUrl);
        showLoading(false);
        return;
    }
    return jQuery.ajax({
        type: "POST",
        url: url,
        contentType: "application/json;charset=utf-8", //WebService 会返回Json类型
        dataType: "json",
        data: param,
        beforeSend: function (x) {
            //x.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            x.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
        },
        success: function (json) {
            //console.log(json)
            showLoading(false);
            callback(json);
        },
        error: function (x, e) {
            console.log(url);
            console.log(param)
            console.log(x);
            console.log(e);
            //document.getElementById("ttextarea").value = x.responseText
            //alert('异常:' + x + e) 
            showLoading(false,true);
        },
        complete: function (x) {
            //showLoading(false);
            //document.getElementById("ttextarea").value = x.responseText
            //alert(0)
            showLoading(false);
        }
    });
}

// 日文平假平排序
var jap_sort = function () {
    var alphabets = ["あ", "い", "う", "え", "お", "か", "き", "く", "け", "こ", "さ", "し", "す", "せ", "そ", "た", "ち", "つ", "て", "と", "な", "に", "ぬ", "ね", "の", "は", "ひ", "ふ", "へ", "ほ", "ま", "み", "む", "め", "も", "や", "ゆ", "よ", "ら", "り", "る", "れ", "ろ", "わ", "を", "が", "ぎ", "ぐ", "げ", "ご", "ざ", "じ", "ず", "ぜ", "ぞ", "だ", "ぢ", "づ", "で", "ど", "ば", "び", "ぶ", "べ", "ぼ", "ぱ", "ぴ", "ぷ", "ぺ", "ぽ", "ん"];
    //var data = ["B2", "D6", "A1", "Ć5", "Č4", "C3"];

    function OrderFunc(data) {
        data.sort(function (a, b) {
            return CharCompare(a, b, 0);
        });
    }

    function CharCompare(a, b, index) {
        if (index == a.length || index == b.length) {
            return 0;
        }
        var aChar = alphabets.indexOf(a.toUpperCase().charAt(index));
        var bChar = alphabets.indexOf(b.toUpperCase().charAt(index));
        if (aChar != bChar) {
            return aChar - bChar
        }
        else {
            return CharCompare(a, b, index + 1)
        }
    }
}

// 预览
function previewPage(shareCategoryId, categoryId, articleId) {
    ///Article.aspx?ShareCategoryID=564&ArticleCategoryID=610&ArticleID=3157
    if (isNull(categoryId) || isNull(articleId)) {
        return;
    }
    jQuery("body,html").animate({ scrollTop: 0 }, 100);

    var elementId = "__preview";
    var previewTmpl = (function () {/*
                    <div id="{0}" style="display:none;position:absolute;left:0px;width:100%;height:100%;font-size:12px;background:#fff;border:0pxsolid#000;z-index:10001;">
                        <button type="button" id="previewPc" data-i18n="preview-PC">电脑效果</button>
                        <button type="button" id="previewApp" data-i18n="preview-APP">手机效果</button>
                        <button type="button" id="previewBack" data-i18n="button-back">返回</button><br/>
                        <iframe id="ifrmPreview" src="about:blank" style="width: 100%; height: 90%"></iframe>
                    </div>
                 */}).toString().match(/[^]*\/\*([^]*)\*\/\}$/)[1];
    previewTmpl = previewTmpl.replace("{0}", elementId);
    if (jQuery("#" + elementId).length <= 0) {
        $("body").append(previewTmpl);
    }

    jQuery("#previewApp").off("click").on("click", function () {
        jQuery("#ifrmPreview").height("90%").width("400px");//width("400px").height(document.body.scrollHeight * 1 - 60);
    })
    jQuery("#previewBack").off("click").on("click", function () {
        $("#" + elementId).CloseDiv();
        $("#" + elementId).remove();
    })
    $("#ifrmPreview").attr("src", '/Article.aspx?ShareCategoryID=' + shareCategoryId + '&ArticleCategoryID=' + categoryId + '&ArticleID=' + articleId + '&action=pre')
    $("#" + elementId).OpenDiv();
    jQuery("#previewPc").off("click").on("click", function () {
        jQuery("#ifrmPreview").height("90%").width("100%");//
    })
    $("#" + elementId).css({ "top": 0 });
    // 可见区域靠顶
    //var _top = $(document).scrollTop() + ($(document).height() - $(document).scrollTop()) / 2 - 50;
}

// 模态对话框 
function showDialog(title, msg, events, callback) {
    if (isNull(title)) {
        title = "Infomation"; //提示
    }
    Modal.dialog(
        {
            title: title,
            msg: msg,
            events: events
        }).on(function (e) {
            if (typeof callback === 'function') {
                callback();
            }
        });
}

// 模态对话框 
function showConfirm(title, msg, callback) {
    var res = false;
    if (isNull(title)) {
        title = "提示";
    }
    Modal.confirm(
        {
            title: title,
            msg: msg
        }).on(function (e) {
            callback(e);
            res = true;
        });
    return res;
}

// is wechat browser .
function isWechat() {
    var ua = navigator.userAgent.toLowerCase();
    if (ua.match(/MicroMessenger/i) == "micromessenger") {
        return true;
    } else {
        return false;
    }
}

function getPlatform() {
    var ua = navigator.userAgent.toLocaleLowerCase();
    var pf = navigator.platform.toLocaleLowerCase();
    var isAndroid = (/android/i).test(ua) || ((/iPhone|iPod|iPad/i).test(ua) && (/linux/i).test(pf)) || (/ucweb.*linux/i.test(ua));
    var isIOS = (/iPhone|iPod|iPad/i).test(ua) && !isAndroid;
    var isWinPhone = (/Windows Phone|ZuneWP7/i).test(ua);

    var mobileType = {
        pc: !isAndroid && !isIOS && !isWinPhone,
        ios: isIOS,
        android: isAndroid,
        winPhone: isWinPhone  
    };

    return mobileType.pc ? "PC" : mobileType.ios ? "iOS" : mobileType.android ? "Android" : mobileType.winPhone ? "WinPhone" : "PC";
}

// 模态框封装 
jQuery(function () {
    window.Modal = function () {
        var alrTemplate = (function () {/*
            <div class="modal fade" id="com-alert" tabindex="-1" role="dialog" aria-labelledby="myModal" aria-hidden="true" style="display:none">
                <div class="modal-dialog modal-dialog-centered modal-lg modal-sm" role="document">
                    <div class="modal-content">
                        <div class="modal-header text-center">
                            <h5 class="modal-title small"><b>[Title]</b></h5>
                        </div>
                        <div class="modal-body small">
                            [Message]
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-primary ok" data-dismiss="modal">[BtnOk]</button>
                            <button type="button" class="btn btn-default cancel" data-dismiss="modal">[BtnCancel]</button>
                        </div>
                    </div>
                </div>
            </div>
         */}).toString().match(/[^]*\/\*([^]*)\*\/\}$/)[1];

        // data-dismiss="modal"

        if (jQuery("#com-alert").length <= 0) {
            jQuery("body").append(alrTemplate);
        }

        var reg = new RegExp("\\[([^\\[\\]]*?)\\]", 'igm');
        var alr = jQuery("#com-alert");
        var ahtml = alr.html();

        var _tip = function (options, sec) {
            alr.html(ahtml);    // 复原  
            alr.find('.ok').hide();
            alr.find('.cancel').hide();
            alr.find('.modal-dialog').removeClass('modal-lg')
            alr.find('.modal-content').width(500);
            _modal(options, sec);

            return {
                on: function (callback) {
                }
            };
        };

        var _alert = function (options) {
            alr.html(ahtml);  // 复原  
            alr.find('.ok').removeClass('btn-success').addClass('btn-primary');
            alr.find('.cancel').hide();
            alr.find('.modal-dialog').removeClass('modal-lg')
            _modal(options);

            return {
                on: function (callback) {
                    if (callback && callback instanceof Function) {
                        alr.find('.ok').click(function () { callback(true) });
                    }
                }
            };
        };

        var _dialog = function (options) {
            alr.html(ahtml); // 复原  
            alr.find('.ok').removeClass('btn-primary').addClass('btn-success');
            alr.find('.modal-dialog').removeClass('modal-sm');
            alr.find('.ok').removeAttr("data-dismiss");
            alr.find('.cancel').show();
            _modal(options);

            return {
                on: function (callback) {
                    if (callback && callback instanceof Function) {
                        alr.find('.ok').click(function () { callback(true) });
                        alr.find('.cancel').click(function () { return; });
                    }
                }
            };
        };

        var _confirm = function (options) {
            alr.html(ahtml); // 复原  
            alr.find('.ok').removeClass('btn-primary').addClass('btn-success');
            alr.find('.modal-dialog').removeClass('modal-lg')
            alr.find('.cancel').show();
            _modal(options);

            return {
                on: function (callback) {
                    if (callback && callback instanceof Function) {
                        alr.find('.ok').click(function () { callback(true) });
                        alr.find('.cancel').click(function () { return; });
                    }
                }
            };
        };

        var _modal = function (options) {
            var ops = {
                msg: "提示内容",
                title: "操作提示",
                btnok: "Ok",//确定
                btncl: "Cancel",//取消
                events: null
            };

            jQuery.extend(ops, options);

            var html = alr.html().replace(reg, function (node, key) {
                return {
                    Title: ops.title,
                    Message: ops.msg,
                    BtnOk: ops.btnok,
                    BtnCancel: ops.btncl
                }[key];
            });

            alr.html(html);
            if (ops.events && ops.events instanceof Function) {
                ops.events(alr);
            }
            alr.modal({
                //width: 250,
                backdrop: 'static'
            });
        }

        return {
            tip: _tip,
            alert: _alert,
            confirm: _confirm,
            dialog: _dialog
        }

    }();
});

