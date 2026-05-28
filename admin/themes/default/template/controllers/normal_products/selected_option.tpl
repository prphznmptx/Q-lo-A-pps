{*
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
*}


{capture name='options_list'}
    <ul>
        {foreach $selected_options as $opt}
            <li>{$opt|escape:'html'}</li>
        {/foreach}
    </ul>
{/capture}
<span class="selected-option-info" data-options="{$smarty.capture.options_list|escape:'html'}">
    {$selected_options|@count} Selected <i class="icon-info-sign"></i>
</span>
