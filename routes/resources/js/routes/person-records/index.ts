import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import attachment from './attachment'
/**
* @see \App\Http\Controllers\PersonRecordController::all
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
export const all = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})

all.definition = {
    methods: ["get","head"],
    url: '/person-records/all',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::all
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
all.url = (options?: RouteQueryOptions) => {
    return all.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::all
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
all.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::all
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
all.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: all.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::all
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
    const allForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: all.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::all
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
        allForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::all
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
        allForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    all.form = allForm
/**
* @see \App\Http\Controllers\PersonRecordController::exportPdf
 * @see app/Http/Controllers/PersonRecordController.php:292
 * @route '/person-records/export-pdf'
 */
export const exportPdf = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportPdf.url(options),
    method: 'get',
})

exportPdf.definition = {
    methods: ["get","head"],
    url: '/person-records/export-pdf',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::exportPdf
 * @see app/Http/Controllers/PersonRecordController.php:292
 * @route '/person-records/export-pdf'
 */
exportPdf.url = (options?: RouteQueryOptions) => {
    return exportPdf.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::exportPdf
 * @see app/Http/Controllers/PersonRecordController.php:292
 * @route '/person-records/export-pdf'
 */
exportPdf.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportPdf.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::exportPdf
 * @see app/Http/Controllers/PersonRecordController.php:292
 * @route '/person-records/export-pdf'
 */
exportPdf.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportPdf.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::exportPdf
 * @see app/Http/Controllers/PersonRecordController.php:292
 * @route '/person-records/export-pdf'
 */
    const exportPdfForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportPdf.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::exportPdf
 * @see app/Http/Controllers/PersonRecordController.php:292
 * @route '/person-records/export-pdf'
 */
        exportPdfForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportPdf.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::exportPdf
 * @see app/Http/Controllers/PersonRecordController.php:292
 * @route '/person-records/export-pdf'
 */
        exportPdfForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportPdf.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportPdf.form = exportPdfForm
/**
* @see \App\Http\Controllers\PersonRecordController::store
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/person-records/store',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PersonRecordController::store
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::store
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::store
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::store
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\PersonRecordController::attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
export const attachments = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: attachments.url(options),
    method: 'get',
})

attachments.definition = {
    methods: ["get","head"],
    url: '/person-records/attachments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
attachments.url = (options?: RouteQueryOptions) => {
    return attachments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
attachments.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: attachments.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
attachments.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: attachments.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
    const attachmentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: attachments.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
        attachmentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: attachments.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
        attachmentsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: attachments.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    attachments.form = attachmentsForm
const personRecords = {
    all: Object.assign(all, all),
exportPdf: Object.assign(exportPdf, exportPdf),
store: Object.assign(store, store),
attachments: Object.assign(attachments, attachments),
attachment: Object.assign(attachment, attachment),
}

export default personRecords