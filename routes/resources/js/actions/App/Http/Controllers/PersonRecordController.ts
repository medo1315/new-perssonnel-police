import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PersonRecordController::index
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/person-records',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::index
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::index
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::index
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::index
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::index
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::index
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\PersonRecordController::allpersonswithrecords
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
export const allpersonswithrecords = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: allpersonswithrecords.url(options),
    method: 'get',
})

allpersonswithrecords.definition = {
    methods: ["get","head"],
    url: '/person-records/all',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::allpersonswithrecords
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
allpersonswithrecords.url = (options?: RouteQueryOptions) => {
    return allpersonswithrecords.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::allpersonswithrecords
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
allpersonswithrecords.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: allpersonswithrecords.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::allpersonswithrecords
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
allpersonswithrecords.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: allpersonswithrecords.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::allpersonswithrecords
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
    const allpersonswithrecordsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: allpersonswithrecords.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::allpersonswithrecords
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
        allpersonswithrecordsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: allpersonswithrecords.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::allpersonswithrecords
 * @see app/Http/Controllers/PersonRecordController.php:24
 * @route '/person-records/all'
 */
        allpersonswithrecordsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: allpersonswithrecords.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    allpersonswithrecords.form = allpersonswithrecordsForm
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
* @see \App\Http\Controllers\PersonRecordController::store_record
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
export const store_record = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store_record.url(options),
    method: 'post',
})

store_record.definition = {
    methods: ["post"],
    url: '/person-records/store',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PersonRecordController::store_record
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
store_record.url = (options?: RouteQueryOptions) => {
    return store_record.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::store_record
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
store_record.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store_record.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::store_record
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
    const store_recordForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store_record.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::store_record
 * @see app/Http/Controllers/PersonRecordController.php:81
 * @route '/person-records/store'
 */
        store_recordForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store_record.url(options),
            method: 'post',
        })
    
    store_record.form = store_recordForm
/**
* @see \App\Http\Controllers\PersonRecordController::get_attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
export const get_attachments = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: get_attachments.url(options),
    method: 'get',
})

get_attachments.definition = {
    methods: ["get","head"],
    url: '/person-records/attachments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::get_attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
get_attachments.url = (options?: RouteQueryOptions) => {
    return get_attachments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::get_attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
get_attachments.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: get_attachments.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::get_attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
get_attachments.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: get_attachments.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::get_attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
    const get_attachmentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: get_attachments.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::get_attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
        get_attachmentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: get_attachments.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::get_attachments
 * @see app/Http/Controllers/PersonRecordController.php:226
 * @route '/person-records/attachments'
 */
        get_attachmentsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: get_attachments.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    get_attachments.form = get_attachmentsForm
/**
* @see \App\Http\Controllers\PersonRecordController::view_attachment
 * @see app/Http/Controllers/PersonRecordController.php:178
 * @route '/person-records/attachment/{id}/view'
 */
export const view_attachment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view_attachment.url(args, options),
    method: 'get',
})

view_attachment.definition = {
    methods: ["get","head"],
    url: '/person-records/attachment/{id}/view',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::view_attachment
 * @see app/Http/Controllers/PersonRecordController.php:178
 * @route '/person-records/attachment/{id}/view'
 */
view_attachment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return view_attachment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::view_attachment
 * @see app/Http/Controllers/PersonRecordController.php:178
 * @route '/person-records/attachment/{id}/view'
 */
view_attachment.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view_attachment.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::view_attachment
 * @see app/Http/Controllers/PersonRecordController.php:178
 * @route '/person-records/attachment/{id}/view'
 */
view_attachment.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: view_attachment.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::view_attachment
 * @see app/Http/Controllers/PersonRecordController.php:178
 * @route '/person-records/attachment/{id}/view'
 */
    const view_attachmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: view_attachment.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::view_attachment
 * @see app/Http/Controllers/PersonRecordController.php:178
 * @route '/person-records/attachment/{id}/view'
 */
        view_attachmentForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: view_attachment.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::view_attachment
 * @see app/Http/Controllers/PersonRecordController.php:178
 * @route '/person-records/attachment/{id}/view'
 */
        view_attachmentForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: view_attachment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    view_attachment.form = view_attachmentForm
/**
* @see \App\Http\Controllers\PersonRecordController::download_attachment
 * @see app/Http/Controllers/PersonRecordController.php:202
 * @route '/person-records/attachment/{id}/download'
 */
export const download_attachment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download_attachment.url(args, options),
    method: 'get',
})

download_attachment.definition = {
    methods: ["get","head"],
    url: '/person-records/attachment/{id}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::download_attachment
 * @see app/Http/Controllers/PersonRecordController.php:202
 * @route '/person-records/attachment/{id}/download'
 */
download_attachment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return download_attachment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::download_attachment
 * @see app/Http/Controllers/PersonRecordController.php:202
 * @route '/person-records/attachment/{id}/download'
 */
download_attachment.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download_attachment.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::download_attachment
 * @see app/Http/Controllers/PersonRecordController.php:202
 * @route '/person-records/attachment/{id}/download'
 */
download_attachment.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download_attachment.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::download_attachment
 * @see app/Http/Controllers/PersonRecordController.php:202
 * @route '/person-records/attachment/{id}/download'
 */
    const download_attachmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: download_attachment.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::download_attachment
 * @see app/Http/Controllers/PersonRecordController.php:202
 * @route '/person-records/attachment/{id}/download'
 */
        download_attachmentForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download_attachment.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::download_attachment
 * @see app/Http/Controllers/PersonRecordController.php:202
 * @route '/person-records/attachment/{id}/download'
 */
        download_attachmentForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download_attachment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    download_attachment.form = download_attachmentForm
/**
* @see \App\Http\Controllers\PersonRecordController::delete_attachment
 * @see app/Http/Controllers/PersonRecordController.php:274
 * @route '/person-records/attachment/{id}'
 */
export const delete_attachment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: delete_attachment.url(args, options),
    method: 'delete',
})

delete_attachment.definition = {
    methods: ["delete"],
    url: '/person-records/attachment/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PersonRecordController::delete_attachment
 * @see app/Http/Controllers/PersonRecordController.php:274
 * @route '/person-records/attachment/{id}'
 */
delete_attachment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return delete_attachment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::delete_attachment
 * @see app/Http/Controllers/PersonRecordController.php:274
 * @route '/person-records/attachment/{id}'
 */
delete_attachment.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: delete_attachment.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::delete_attachment
 * @see app/Http/Controllers/PersonRecordController.php:274
 * @route '/person-records/attachment/{id}'
 */
    const delete_attachmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: delete_attachment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::delete_attachment
 * @see app/Http/Controllers/PersonRecordController.php:274
 * @route '/person-records/attachment/{id}'
 */
        delete_attachmentForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: delete_attachment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    delete_attachment.form = delete_attachmentForm
const PersonRecordController = { index, allpersonswithrecords, exportPdf, store_record, get_attachments, view_attachment, download_attachment, delete_attachment }

export default PersonRecordController