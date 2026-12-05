const PAGINATOR_TEMPLATE = {
    prev: '<li class="prev page-item"><a class="page-link" href="javascript:;" aria-label="Previous"><span aria-hidden="true">&laquo;</span><span class="sr-only">Previous</span></a></li>',
    next: '<li class="next page-item"><a class="page-link" href="javascript:;" aria-label="Next"><span aria-hidden="true">&raquo;</span><span class="sr-only">Next</span></a></li>',
    page: '<li class="page page-item"><a class="page-link" href="javascript:;">{{page}}</a></li>',
    empty: '<tr><td colspan="30" data-i18n="SYSTEM.UI.empty">Empty</td></tr>'
}

$(document).ready(function () {
    $("#btnSearchProduct").on("click", function () {
        _search()
    })
    $(".searchProductCategory").on("click", function (e, v) {
        $(".productCategoryContent").html($(this).html())
        $(".productCategoryContent").data("id", $(this).data("id"))
    })

    // 手机侧边侧动菜单
    var $nav = $('#main-nav').hcOffcanvasNav({
        disableAt: 1024,
        customToggle: $('.toggle'),
        //navTitle: 'All Categories',
        levelTitles: false,
        levelTitleAsBack: true
    }); 

    $(".custom-toggler").on("click", function () {
        $('.toggle').trigger("click")
    })
})


function _changeLang(val) {
    var url = location.href
    //jQuery(".nav").append('<iframe style="width: 501px; height: 501px;" src="' + url + "?lang=" +val +'" />');
    //window.location.reload();
    if (url.indexOf("lang") >= 0) {
        url = url.replace(/\?lang=en/g, "");
        url = url.replace(/\?lang=cn/g, "");
        url = url.replace(/\?lang=ru/g, "");
        url = url.replace(/\?lang=es/g, "");
        url = url.replace(/&lang=en/g, "");
        url = url.replace(/&lang=cn/g, "");
        url = url.replace(/&lang=ru/g, "");
        url = url.replace(/&lang=es/g, "");
    }
    
    if (url.indexOf("?") >= 0) {
        url = url + "&lang=" + val;
    }
    else {
        url = url + "?lang=" + val;
    }

    url = "/redirect.aspx?lang=" + val + "&r=" + encodeURIComponent(url);

    location.href = url
}

function _search(pageIndex) {
    var productTmpl = (function () {/*
        <div class="col-md-4 mb-3">
            <div class="card" style="min-height:400px">
                <div class="card-img-top" style="width: 100%; height: 170px; background: url({0}) center center no-repeat">
                </div>
                <div class="card-body text-primary">
                    <h5 class="card-title">{1}</h5>
                    <p class="card-text text-secondary small">{2}</p>
                    <div style="position: absolute; bottom: 0;width:100%;text-align:right;height:50px;line-height:50px">
                        <a class="btn btn-outline-success btn-sm mr-4" href='{3}' target='_blank'> >> </a>
                    </div>
                </div>
            </div>
        </div>
        */}).toString().match(/[^]*\/\*([^]*)\*\/\}$/)[1];

    var keyword = $("#_productKeyword").val();
    if (isNull(keyword)) {
        showToast(_tooltip, _searchPlaceHolder);
        return;
    }
    var articleCategoryID = $("#searchProductCategory").data("id");
    var _pageSize = 9;
    var pageIndex = 1;
    var param = "'returnFields':'','searchKeywords':'" + keyword + "','articleCategoryID':" + articleCategoryID + ",'pageSize':" + _pageSize + ",'pageIndex':" + pageIndex + ",'orderBy':'','orderType':0,'hasChildCategoryArticle':true";
    var action = "/DataService.asmx/GetArticleList"; 
    ajax_submit(param, action, function (data) {
        var result = "<div class='row'>";
        var odd = "</div><div class='row'>";
        if (!isNull(data) && !isNull(data.d) && !isNull(data.d.Data)) {
            if (data.d.RecordCount <= 0) {
                $("#ServerPageNavigation").hide();
                result += _searchNoResult;
            }
            else if (data.d.RecordCount > 0) {
                $("#ServerPageNavigation").hide();
                $("#ClientPageNavigation").hide();
                if (data.d.RecordCount > _pageSize) {
                    jQuery.jqPaginator("#pagination1", {
                        totalCounts: data.d.RecordCount,
                        pageSize: parseInt(_pageSize),
                        visiblePages: parseInt(_pageSize),
                        currentPage: parseInt(pageIndex),
                        prev: PAGINATOR_TEMPLATE.prev,
                        next: PAGINATOR_TEMPLATE.next,
                        page: PAGINATOR_TEMPLATE.page,
                        onPageChange: function (pageIndex, type) {
                            if (type == 'change') {
                                _search(pageIndex);
                            }
                        }
                    });
                    $("#ClientPageNavigation").show();
                } 
            }

            for (var i = 0; i < data.d.Data.length; i++) {
                result += productTmpl.replace("{0}", data.d.Data[i].ImageUrl)
                    .replace("{1}", data.d.Data[i].Title)
                    .replace("{2}", data.d.Data[i].Description)
                    .replace("{3}", "/detail/0/" + data.d.Data[i].CategoryID + "/" + data.d.Data[i].ID + ".html")
                if (i % 3 == 0 && i > 1) {
                    result += odd;
                }
            }
        }
        else {
            result += _searchNoResult;
        }

        result += "</div>";
        $("#productList").html(result);
    });

    
}


 