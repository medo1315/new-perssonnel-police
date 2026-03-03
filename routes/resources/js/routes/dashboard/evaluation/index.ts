import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
export const report = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: report.url(options),
    method: 'get',
})

report.definition = {
    methods: ["get","head"],
    url: '/dashboard/evaluation/report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
report.url = (options?: RouteQueryOptions) => {
    return report.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
report.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: report.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
report.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: report.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
    const reportForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: report.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
        reportForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: report.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
        reportForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: report.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    report.form = reportForm
/**
* @see \App\Http\Controllers\HomeController::data
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
export const data = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: data.url(options),
    method: 'get',
})

data.definition = {
    methods: ["get","head"],
    url: '/api/dashboard/evaluation',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::data
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
data.url = (options?: RouteQueryOptions) => {
    return data.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::data
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
data.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: data.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::data
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
data.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: data.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::data
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
    const dataForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: data.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::data
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
        dataForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: data.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::data
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
        dataForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: data.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    data.form = dataForm
const evaluation = {
    report: Object.assign(report, report),
data: Object.assign(data, data),
}

export default evaluation