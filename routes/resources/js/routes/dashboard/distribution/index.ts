import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
export const report = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: report.url(options),
    method: 'get',
})

report.definition = {
    methods: ["get","head"],
    url: '/dashboard/distribution/report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
report.url = (options?: RouteQueryOptions) => {
    return report.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
report.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: report.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
report.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: report.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
    const reportForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: report.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
        reportForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: report.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::report
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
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
const distribution = {
    report: Object.assign(report, report),
}

export default distribution