/**
* NOTICE OF LICENSE
*
* This source file is subject to the Open Software License version 3.0
* that is bundled with this package in the file LICENSE.md
* It is also available through the world-wide-web at this URL:
* https://opensource.org/license/osl-3-0-php
* If you did not receive a copy of the license and are unable to
* obtain it through the world-wide-web, please send an email
* to support@qloapps.com so we can send you a copy immediately.
*
* DISCLAIMER
*
* Do not edit or add to this file if you wish to upgrade this module to a newer
* versions in the future. If you wish to customize this module for your needs
* please refer to https://store.webkul.com/customisation-guidelines for more information.
*
* @author Webkul IN
* @copyright Since 2010 Webkul
* @license https://opensource.org/license/osl-3-0-php Open Software License version 3.0
*/

/*---- AdminHotelHeaderMedia — Header Media Settings admin page ---- */
$(document).ready(function () {

    $('#qlo-media-type').on('change', function () {
        var type = parseInt($(this).val(), 10);
        if (type === wkHmMediaTypeImage) {
            $('#qlo-video-settings').hide();
            $('#qlo-image-settings, #qlo-image-panel, #qlo-slider-info').show();
            closeImgForm(false);
        } else {
            $('#qlo-image-settings, #qlo-image-panel, #qlo-slider-info').hide();
            closeImgForm(false);
            $('#qlo-video-settings').show();
        }
    });

    $(document).on('change', 'input[name="WK_HEADER_SLIDER_AUTO_PLAY"]', function () {
        if ($(this).val() === '1') {
            $('#qlo-slide-interval-group, #qlo-slide-anim-group').show();
        } else {
            $('#qlo-slide-interval-group, #qlo-slide-anim-group').hide();
        }
    });

    $(document).on('change', '#qlo-img-form-file', function () {
        renderFileListHm(this.files);
    });

    $(document).on('click', '.qlo-remove-file', function () {
        var removeIdx = parseInt($(this).data('index'), 10);
        var fileInput = document.getElementById('qlo-img-form-file');
        if (!fileInput || !fileInput.files) { return; }
        try {
            var dt = new DataTransfer();
            for (var i = 0; i < fileInput.files.length; i++) {
                if (i !== removeIdx) { dt.items.add(fileInput.files[i]); }
            }
            fileInput.files = dt.files;
        } catch (_e) {
            /* DataTransfer not supported — remove display item only */
        }
        renderFileListHm(fileInput.files);
    });

    function renderFileListHm(files) {
        var $list = $('#qlo-img-files-list').empty();
        if (!files || !files.length) { $list.hide(); return; }
        $list.show();
        for (var i = 0; i < files.length; i++) {
            (function (idx, file) {
                var size = file.size < 1048576
                    ? (file.size / 1024).toFixed(1) + ' KB'
                    : (file.size / 1048576).toFixed(1) + ' MB';
                var $li = $(
                    '<li>' +
                        '<span class="qlo-file-name">' + escapeHtmlHm(file.name) + '</span>' +
                        '<span class="qlo-file-size text-muted">(' + size + ')</span>' +
                        '<button type="button" class="btn btn-default qlo-remove-file" data-index="' + idx + '" title="Remove">' +
                            '<i class="icon-trash"></i>' +
                        '</button>' +
                    '</li>'
                );
                $list.append($li);
            })(i, files[i]);
        }
    }

    hideOtherLanguage(wkHmDefaultLangId);

    $('#qlo-source-type').on('change', function () {
        if ($(this).val() === 'url') {
            $('#qlo-video-upload-field').fadeOut(150, function () {
                slideFromLeft($('#qlo-video-url-field'));
            });
        } else {
            $('#qlo-video-url-field').fadeOut(150, function () {
                slideFromLeft($('#qlo-video-upload-field'));
            });
        }
    });

    function slideFromLeft($el) {
        $el.removeClass('qlo-anim-slide-left').show();
        $el[0].offsetWidth; // force reflow so animation restarts cleanly
        $el.addClass('qlo-anim-slide-left');
    }

    $(document).on('click', '#qlo-vid-file-add-btn', function () {
        $('#qlo-video-file-input').trigger('click');
    });
    $(document).on('change', '#qlo-video-file-input', function () {
        var name = this.files && this.files[0] ? this.files[0].name : '';
        var $hint = $('.qlo-vid-filename');
        if (name) {
            $hint.text(name).show();
        } else {
            $hint.hide();
        }
    });

    $(document).on('click', '#qlo-delete-video', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var $btn = $(this);
        var id   = $btn.data('id');
        var msg  = $btn.data('confirm') || 'Delete this video?';
        if (!confirm(msg)) {
            return;
        }
        $btn.prop('disabled', true);
        $.ajax({
            url:  wkHmCurrentIndex,
            type: 'POST',
            data: { ajax: 1, action: 'deleteMedia', id_header_media: id, token: wkHmToken },
            success: function (raw) {
                var data = safeParseJsonHm(raw);
                if (data && data.success) {
                    $('#qlo-current-video-wrap').hide();
                    $('#qlo-add-video-wrap').show();
                    $('#qlo-source-type').val('upload').trigger('change');
                    $('#qlo-video-url-input').val('');
                    $('#qlo-video-file-input').val('');
                    $('.qlo-vid-filename').hide().text('');
                    showSuccessMessage(data.confirmations || 'Video deleted successfully.');
                } else {
                    $btn.prop('disabled', false);
                    showErrorMessage(data ? data.errors.join('<br>') : 'Delete failed.');
                }
            },
            error: function () {
                $btn.prop('disabled', false);
                showErrorMessage('Request failed.');
            }
        });
    });

    $('#qlo-add-image-btn').on('click', function () {
        openImgForm('add');
    });

    $('#qlo-img-file-add-btn').on('click', function () {
        $('#qlo-img-form-file').trigger('click');
    });

    $(document).on('click', '.qlo-edit-img', function () {
        var $row     = $(this).closest('tr.qlo-img-row');
        var id       = parseInt($row.data('id'), 10);
        var tagLines = $row.data('tag-lines') || {};
        var isActive = $row.find('.list-action-enable').hasClass('action-enabled');
        var thumbSrc = $row.find('img.qlo-img-thumb').attr('src') || '';
        openImgForm('edit', id, tagLines, isActive, thumbSrc);
    });

    /* ---- Bulk tag line panel mutual exclusivity ---- */
    $('#qlo-bulk-tagline-form').on('show.bs.collapse', function () {
        $('#qlo-bulk-tagline-panel').show();
        closeImgForm(true);
    });
    $('#qlo-bulk-tagline-form').on('hidden.bs.collapse', function () {
        $('#qlo-bulk-tagline-panel').hide();
    });

    $('#qlo-bulk-tagline-cancel').on('click', function () {
        $('#qlo-bulk-tagline-form').collapse('hide');
    });

    /* ---- Bulk tag line ---- */
    $('#qlo-bulk-tagline-apply').on('click', function () {
        var tagLines = {};
        $('.qlo-bulk-tagline-field').each(function () {
            tagLines[$(this).data('lang')] = $.trim($(this).val());
        });
        var postData = { ajax: 1, action: 'bulkUpdateTagLines', token: wkHmToken };
        $.each(tagLines, function (langId, val) {
            postData['tag_line_' + langId] = val;
        });
        var $btn = $(this).prop('disabled', true);
        $.ajax({
            url:  wkHmCurrentIndex,
            type: 'POST',
            data: postData,
            success: function (raw) {
                $btn.prop('disabled', false);
                var data = safeParseJsonHm(raw);
                if (data && data.success) {
                    var updatedTagLines = safeParseJsonHm(data.tag_lines_json) || tagLines;
                    $('#qlo-image-tbody .qlo-img-row').each(function () {
                        $(this).attr('data-tag-lines', data.tag_lines_json);
                        $(this).data('tag-lines', updatedTagLines);
                        var display = data.tag_line || '';
                        $(this).find('.qlo-img-tagline-cell').text(
                            display.length > 50 ? display.substring(0, 50) + '...' : (display || '—')
                        );
                    });
                    showSuccessMessage(data.confirmations);
                } else {
                    showErrorMessage(data ? data.errors.join('<br>') : 'Update failed.');
                }
            },
            error: function () { $btn.prop('disabled', false); showErrorMessage('Request failed.'); }
        });
    });

    $('#qlo-img-form-cancel, #qlo-img-edit-cancel').on('click', function () {
        closeImgForm(true);
    });

    $('#qlo-img-form-upload-btn').on('click', function () {
        var fileInput = document.getElementById('qlo-img-form-file');
        var files     = fileInput ? Array.prototype.slice.call(fileInput.files) : [];
        if (!files.length) {
            showErrorMessage((typeof wkHmI18n !== 'undefined') ? wkHmI18n.noFileSelected : 'Please select at least one image file.');
            return;
        }
        uploadImagesWithTagLine(files);
    });

    $('#qlo-img-form-save-btn').on('click', function () {
        var id = parseInt($.trim($('#qlo-img-form-id').val()), 10);
        if (id) {
            saveEditedImage(id);
        }
    });

    $(document).on('click', '.qlo-img-row .list-action-enable', function (e) {
        e.preventDefault();
        var $link  = $(this);
        var $row   = $link.closest('tr.qlo-img-row');
        var id     = parseInt($row.data('id'), 10);
        var active = $link.hasClass('action-enabled') ? 0 : 1;
        $.ajax({
            url:  wkHmCurrentIndex,
            type: 'POST',
            data: { ajax: 1, action: 'toggle_image_active', id_header_media: id, active: active, token: wkHmToken },
            success: function (raw) {
                var data = safeParseJsonHm(raw);
                if (data && data.success) {
                    $link.toggleClass('action-enabled action-disabled');
                    $link.find('i').toggleClass('hidden');
                    showSuccessMessage(data.confirmations);
                } else {
                    showErrorMessage(data ? data.errors.join('<br>') : 'Update failed.');
                }
            },
            error: function () { showErrorMessage('Request failed.'); }
        });
    });

    $(document).on('click', '.qlo-delete-img', function () {
        var id = parseInt($(this).data('id'), 10);
        $.ajax({
            url:  wkHmCurrentIndex,
            type: 'POST',
            data: { ajax: 1, action: 'deleteMedia', id_header_media: id, token: wkHmToken },
            success: function (raw) {
                var data = safeParseJsonHm(raw);
                if (data && data.success) {
                    var $row = $('#qlo-image-tbody .qlo-img-row[data-id="' + id + '"]');
                    if (parseInt($('#qlo-img-form-id').val(), 10) === id) {
                        closeImgForm(false);
                    }
                    $row.fadeOut(250, function () {
                        $row.remove();
                        var count = $('#qlo-image-tbody .qlo-img-row').length;
                        $('#qlo-image-count').text(count);
                        if (!count) {
                            $('#qlo-no-images').show();
                        }
                        updateBulkActionsVisibility();
                    });
                } else {
                    showErrorMessage(data ? data.errors.join('<br>') : 'Delete failed.');
                }
            },
            error: function () { showErrorMessage('Request failed.'); }
        });
    });

    if ($('#qlo-image-table').length) {
        var _hmDragOriginalOrder = null;
        $('#qlo-image-table').tableDnD({
            dragHandle:  'dragHandle',
            onDragClass: 'myDragClass',
            onDragStart: function (table) {
                _hmDragOriginalOrder = [];
                $(table).find('tbody tr.qlo-img-row').each(function () {
                    _hmDragOriginalOrder.push(parseInt($(this).data('id'), 10));
                });
            },
            onDrop: function (table) {
                var ids = [];
                $(table).find('tbody tr.qlo-img-row').each(function (i) {
                    var id = parseInt($(this).data('id'), 10);
                    ids.push(id);
                    $(this).find('.positions').text(i + 1);
                });
                /* Only save when the row order actually changed */
                if (_hmDragOriginalOrder && JSON.stringify(ids) === JSON.stringify(_hmDragOriginalOrder)) {
                    return;
                }
                $.post(wkHmCurrentIndex, {
                    ajax:      1,
                    action:    'saveImagePositions',
                    image_ids: ids,
                    token:     wkHmToken
                }, function (raw) {
                    var data = safeParseJsonHm(raw);
                    if (data && data.success) {
                        showSuccessMessage(data.confirmations);
                    }
                });
            }
        });
    }

    function openImgForm(mode, id, tagLines, isActive, imgUrl) {
        $('#qlo-img-form-id').val(id || '');
        $('#qlo-form-upload-progress').hide();

        $('#qlo-bulk-tagline-panel').hide();
        if ($('#qlo-bulk-tagline-form').hasClass('in')) {
            $('#qlo-bulk-tagline-form').collapse('hide');
        }

        if (mode === 'edit') {
            $('#qlo-img-add-footer').hide();
            $('#qlo-img-edit-footer').show();
            $('#qlo-img-form-file-group').hide();
            $('#qlo-img-files-list').hide().empty();
            $('#qlo-img-form-add-active-group').hide();
            $('#qlo-img-form-edit-group').show();
            if (isActive) {
                $('#wk_img_active_edit_on').prop('checked', true);
            } else {
                $('#wk_img_active_edit_off').prop('checked', true);
            }
            tagLines = tagLines || {};
            $('.qlo-form-tagline-field').each(function () {
                var langId = $(this).data('lang');
                $(this).val(tagLines[langId] || '');
            });
            if (imgUrl) {
                $('#qlo-img-edit-thumb').attr('src', imgUrl);
                $('#qlo-img-edit-preview-group').show();
            } else {
                $('#qlo-img-edit-preview-group').hide();
            }
        } else {
            $('#qlo-img-edit-footer').hide();
            $('#qlo-img-add-footer').show();
            $('#qlo-img-form-file-group').show();
            $('#qlo-img-form-add-active-group').show();
            $('#qlo-img-form-edit-group').hide();
            $('#qlo-img-edit-preview-group').hide();
            var fileInput = document.getElementById('qlo-img-form-file');
            if (fileInput) {
                fileInput.value = '';
            }
            $('#qlo-img-files-list').hide().empty();
            $('#wk_img_active_add_on').prop('checked', true);
            $('.qlo-form-tagline-field').val('');
        }

        hideOtherLanguage(id_language);

        var scrollToImagePanel = function () {
            var headerH = ($('.page-head').length ? $('.page-head').outerHeight() : 46) + 10;
            $('html, body').animate({ scrollTop: $('#qlo-image-panel').offset().top - headerH }, 400);
        };

        if (!$('#qlo-img-form-panel').is(':visible')) {
            $('#qlo-img-form-panel').slideDown(350, scrollToImagePanel);
        } else {
            scrollToImagePanel();
        }
    }

    function closeImgForm(animated) {
        if (!$('#qlo-img-form-panel').is(':visible')) {
            return;
        }
        function resetForm() {
            $('#qlo-img-form-id').val('');
            $('#qlo-img-form-file-group').show();
            $('#qlo-img-form-add-active-group').show();
            $('#qlo-img-form-edit-group').hide();
            $('#qlo-img-edit-preview-group').hide();
            $('#qlo-img-edit-thumb').attr('src', '');
            $('#wk_img_active_add_on').prop('checked', true);
            var fileInput = document.getElementById('qlo-img-form-file');
            if (fileInput) {
                fileInput.value = '';
            }
            $('#qlo-img-files-list').hide().empty();
            $('.qlo-form-tagline-field').val('');
            $('#qlo-form-upload-progress').hide();
            $('#qlo-img-edit-footer').hide();
            $('#qlo-img-add-footer').show();
        }
        if (animated === false) {
            $('#qlo-img-form-panel').hide();
            resetForm();
        } else {
            $('#qlo-img-form-panel').slideUp(300, resetForm);
        }
    }

    function getFormTagLines() {
        var tagLines = {};
        $('.qlo-form-tagline-field').each(function () {
            tagLines[$(this).data('lang')] = $.trim($(this).val());
        });
        return tagLines;
    }

    function saveEditedImage(id) {
        var tagLines = getFormTagLines();
        var active   = parseInt($('input[name="wk_img_active_edit"]:checked').val() || 0, 10);
        var postData = { ajax: 1, action: 'edit_image', id_header_media: id, active: active, token: wkHmToken };
        $.each(tagLines, function (langId, val) {
            postData['tag_line_' + langId] = val;
        });

        $.ajax({
            url:  wkHmCurrentIndex,
            type: 'POST',
            data: postData,
            success: function (raw) {
                var resp = safeParseJsonHm(raw);
                if (resp && resp.success) {
                    var $row = $('#qlo-image-tbody .qlo-img-row[data-id="' + id + '"]');
                    var updatedTagLines = safeParseJsonHm(resp.tag_lines_json) || tagLines;
                    $row.attr('data-tag-lines', resp.tag_lines_json);
                    $row.data('tag-lines', updatedTagLines);
                    var display = resp.tag_line || '';
                    $row.find('.qlo-img-tagline-cell').text(
                        display.length > 50 ? display.substring(0, 50) + '...' : (display || '—')
                    );
                    var nowActive = parseInt(resp.active, 10);
                    var $toggle = $row.find('.list-action-enable');
                    $toggle.toggleClass('action-enabled', !!nowActive)
                           .toggleClass('action-disabled', !nowActive);
                    $toggle.find('i.icon-check').toggleClass('hidden', !nowActive);
                    $toggle.find('i.icon-remove').toggleClass('hidden', !!nowActive);
                    $toggle.attr('href', $toggle.attr('href').replace(/active=\d+/, 'active=' + (nowActive ? 0 : 1)));
                    closeImgForm(true);
                    showSuccessMessage(resp.confirmations || 'Image updated successfully.');
                } else {
                    showErrorMessage(resp ? resp.errors.join('<br>') : 'Update failed.');
                }
            },
            error: function () { showErrorMessage('Request failed.'); }
        });
    }

    function uploadImagesWithTagLine(files) {
        var index    = 0;
        var tagLines = getFormTagLines();
        var active   = parseInt($('input[name="wk_img_active_add"]:checked').val() || 1, 10);
        $('#qlo-form-upload-progress').show();
        $('#qlo-img-form-upload-btn').prop('disabled', true);

        function next() {
            if (index >= files.length) {
                $('#qlo-form-upload-progress').hide();
                $('#qlo-img-form-upload-btn').prop('disabled', false);
                closeImgForm(true);
                return;
            }
            var file = files[index++];
            var fd   = new FormData();
            fd.append('header_image_file', file);
            fd.append('ajax',   '1');
            fd.append('action', 'uploadImage');
            fd.append('token',  wkHmToken);
            fd.append('active', active);
            $.each(tagLines, function (langId, val) {
                fd.append('tag_line_' + langId, val);
            });

            $.ajax({
                url:         wkHmCurrentIndex,
                type:        'POST',
                data:        fd,
                processData: false,
                contentType: false,
                success: function (raw) {
                    var resp = safeParseJsonHm(raw);
                    if (resp && resp.success) {
                        var uploadedTagLines = safeParseJsonHm(resp.tag_lines_json) || tagLines;
                        appendImageRow(resp.id, resp.imgUrl, resp.tag_line || '', uploadedTagLines, resp.tag_lines_json || '{}', parseInt(resp.active, 10));
                        console.log(resp);
                        showSuccessMessage('Image uploaded successfully.');
                    } else {
                        showErrorMessage(file.name + ': ' + (resp ? resp.errors.join(', ') : 'Upload failed.'));
                    }
                    next();
                },
                error: function () {
                    showErrorMessage(file.name + ': Request failed.');
                    next();
                }
            });
        }
        next();
    }

    function appendImageRow(id, imgUrl, tagLineDisplay, tagLines, tagLinesJson, active) {
        id     = parseInt(id, 10);
        active = active !== undefined ? !!active : true;
        var display      = tagLineDisplay || '';
        var cellText     = display.length > 50 ? display.substring(0, 50) + '...' : (display || '—');
        var pos          = parseInt($('#qlo-image-count').text(), 10) + 1;
        var nextActive   = active ? 0 : 1;
        var toggleUrl    = wkHmCurrentIndex + '&ajax=1&action=toggle_image_active&id_header_media=' + id + '&active=' + nextActive + '&token=' + wkHmToken;
        var toggleClass  = active ? 'action-enabled' : 'action-disabled';
        var checkHidden  = active ? '' : ' hidden';
        var removeHidden = active ? ' hidden' : '';

        var $row = $(
            '<tr class="qlo-img-row" id="wk_img_' + id + '" data-id="' + id + '"' +
                ' data-tag-lines="' + escapeAttrHm(tagLinesJson) + '">' +
                '<td class="row-selector text-center"><input type="checkbox" name="htl_header_mediaBox[]" class="noborder qlo-img-checkbox" value="' + id + '"></td>' +
                '<td><img src="' + escapeHtmlHm(imgUrl) + '" class="qlo-img-thumb img-thumbnail" alt=""></td>' +
                '<td class="qlo-img-tagline-cell">' + escapeHtmlHm(cellText) + '</td>' +
                '<td class="pointer dragHandle center positionImage" id="td_wk_img_' + id + '">' +
                    '<div class="dragGroup"><div class="positions">' + pos + '</div></div>' +
                '</td>' +
                '<td class="center">' +
                    '<a class="list-action-enable ajax_table_link ' + toggleClass + '"' +
                        ' href="' + escapeAttrHm(toggleUrl) + '">' +
                        '<i class="icon-check' + checkHidden + '"></i>' +
                        '<i class="icon-remove' + removeHidden + '"></i>' +
                    '</a>' +
                '</td>' +
                '<td class="text-right">' +
                    '<div class="btn-group-action">' +
                        '<div class="btn-group pull-right">' +
                            '<button type="button" class="btn btn-default qlo-edit-img" data-id="' + id + '">' +
                                '<i class="icon-pencil"></i>&nbsp;Edit' +
                            '</button>' +
                            '<button class="btn btn-default dropdown-toggle" data-toggle="dropdown">' +
                                '<i class="icon-caret-down"></i>&nbsp;' +
                            '</button>' +
                            '<ul class="dropdown-menu">' +
                                '<li>' +
                                    '<a href="javascript:void(0);" class="qlo-delete-img" data-id="' + id + '">' +
                                        '<i class="icon-trash"></i>&nbsp;Delete this image' +
                                    '</a>' +
                                '</li>' +
                            '</ul>' +
                        '</div>' +
                    '</div>' +
                '</td>' +
            '</tr>'
        );
        $row.data('tag-lines', tagLines);

        $('#qlo-image-tbody').append($row);
        $('#qlo-image-table').tableDnDUpdate();
        $('#qlo-no-images').hide();
        $('#qlo-image-count').text(parseInt($('#qlo-image-count').text(), 10) + 1);
        updateBulkActionsVisibility();
    }

    function updateBulkActionsVisibility() {
        var count = $('#qlo-image-tbody .qlo-img-row').length;
        $('#qlo-bulk-actions-row').toggle(count > 1);
    }

    function safeParseJsonHm(raw) {
        try { return JSON.parse(raw); } catch (_e) { return null; }
    }

    function escapeHtmlHm(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function escapeAttrHm(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

});
