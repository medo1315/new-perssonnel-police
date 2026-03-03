import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\HomeController::home
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
export const home = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})

home.definition = {
    methods: ["get","head"],
    url: '/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::home
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
home.url = (options?: RouteQueryOptions) => {
    return home.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::home
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
home.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::home
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
home.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: home.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::home
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
    const homeForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: home.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::home
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
        homeForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: home.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::home
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
        homeForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: home.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    home.form = homeForm
/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
export const leaves = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: leaves.url(options),
    method: 'get',
})

leaves.definition = {
    methods: ["get","head"],
    url: '/dashboard/leaves',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
leaves.url = (options?: RouteQueryOptions) => {
    return leaves.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
leaves.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: leaves.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
leaves.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: leaves.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
    const leavesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: leaves.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
        leavesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: leaves.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
        leavesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: leaves.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    leaves.form = leavesForm
/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
export const evaluation = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluation.url(options),
    method: 'get',
})

evaluation.definition = {
    methods: ["get","head"],
    url: '/dashboard/evaluation',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
evaluation.url = (options?: RouteQueryOptions) => {
    return evaluation.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
evaluation.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluation.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
evaluation.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: evaluation.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
    const evaluationForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: evaluation.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
        evaluationForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluation.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
        evaluationForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluation.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    evaluation.form = evaluationForm
/**
* @see \App\Http\Controllers\HomeController::evaluationReport
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
export const evaluationReport = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluationReport.url(options),
    method: 'get',
})

evaluationReport.definition = {
    methods: ["get","head"],
    url: '/dashboard/evaluation/report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::evaluationReport
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
evaluationReport.url = (options?: RouteQueryOptions) => {
    return evaluationReport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::evaluationReport
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
evaluationReport.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluationReport.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::evaluationReport
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
evaluationReport.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: evaluationReport.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::evaluationReport
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
    const evaluationReportForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: evaluationReport.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::evaluationReport
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
        evaluationReportForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluationReport.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::evaluationReport
 * @see app/Http/Controllers/HomeController.php:771
 * @route '/dashboard/evaluation/report'
 */
        evaluationReportForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluationReport.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    evaluationReport.form = evaluationReportForm
/**
* @see \App\Http\Controllers\HomeController::evaluationData
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
export const evaluationData = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluationData.url(options),
    method: 'get',
})

evaluationData.definition = {
    methods: ["get","head"],
    url: '/api/dashboard/evaluation',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::evaluationData
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
evaluationData.url = (options?: RouteQueryOptions) => {
    return evaluationData.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::evaluationData
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
evaluationData.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluationData.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::evaluationData
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
evaluationData.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: evaluationData.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::evaluationData
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
    const evaluationDataForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: evaluationData.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::evaluationData
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
        evaluationDataForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluationData.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::evaluationData
 * @see app/Http/Controllers/HomeController.php:628
 * @route '/api/dashboard/evaluation'
 */
        evaluationDataForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluationData.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    evaluationData.form = evaluationDataForm
/**
* @see \App\Http\Controllers\HomeController::getStatistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
export const getStatistics = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getStatistics.url(options),
    method: 'get',
})

getStatistics.definition = {
    methods: ["get","head"],
    url: '/api/dashboard/statistics',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::getStatistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
getStatistics.url = (options?: RouteQueryOptions) => {
    return getStatistics.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::getStatistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
getStatistics.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getStatistics.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::getStatistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
getStatistics.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getStatistics.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::getStatistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
    const getStatisticsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getStatistics.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::getStatistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
        getStatisticsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getStatistics.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::getStatistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
        getStatisticsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getStatistics.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getStatistics.form = getStatisticsForm
/**
* @see \App\Http\Controllers\HomeController::distributionReport
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
export const distributionReport = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: distributionReport.url(options),
    method: 'get',
})

distributionReport.definition = {
    methods: ["get","head"],
    url: '/dashboard/distribution/report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::distributionReport
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
distributionReport.url = (options?: RouteQueryOptions) => {
    return distributionReport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::distributionReport
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
distributionReport.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: distributionReport.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::distributionReport
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
distributionReport.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: distributionReport.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::distributionReport
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
    const distributionReportForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: distributionReport.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::distributionReport
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
        distributionReportForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: distributionReport.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::distributionReport
 * @see app/Http/Controllers/HomeController.php:619
 * @route '/dashboard/distribution/report'
 */
        distributionReportForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: distributionReport.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    distributionReport.form = distributionReportForm
/**
* @see \App\Http\Controllers\HomeController::updateDailyStatistic
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
export const updateDailyStatistic = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateDailyStatistic.url(options),
    method: 'post',
})

updateDailyStatistic.definition = {
    methods: ["post"],
    url: '/dashboard/daily-statistic',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\HomeController::updateDailyStatistic
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
updateDailyStatistic.url = (options?: RouteQueryOptions) => {
    return updateDailyStatistic.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::updateDailyStatistic
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
updateDailyStatistic.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateDailyStatistic.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\HomeController::updateDailyStatistic
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
    const updateDailyStatisticForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateDailyStatistic.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\HomeController::updateDailyStatistic
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
        updateDailyStatisticForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateDailyStatistic.url(options),
            method: 'post',
        })
    
    updateDailyStatistic.form = updateDailyStatisticForm
/**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
export const fullForce = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fullForce.url(options),
    method: 'get',
})

fullForce.definition = {
    methods: ["get","head"],
    url: '/dashboard/full-force',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
fullForce.url = (options?: RouteQueryOptions) => {
    return fullForce.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
fullForce.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fullForce.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
fullForce.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: fullForce.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
    const fullForceForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: fullForce.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
        fullForceForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fullForce.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
        fullForceForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fullForce.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    fullForce.form = fullForceForm
/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
export const drivers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: drivers.url(options),
    method: 'get',
})

drivers.definition = {
    methods: ["get","head"],
    url: '/dashboard/drivers',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
drivers.url = (options?: RouteQueryOptions) => {
    return drivers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
drivers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: drivers.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
drivers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: drivers.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
    const driversForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: drivers.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
        driversForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: drivers.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
        driversForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: drivers.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    drivers.form = driversForm
/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
export const penalties = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: penalties.url(options),
    method: 'get',
})

penalties.definition = {
    methods: ["get","head"],
    url: '/dashboard/penalties',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
penalties.url = (options?: RouteQueryOptions) => {
    return penalties.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
penalties.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: penalties.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
penalties.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: penalties.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
    const penaltiesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: penalties.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
        penaltiesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: penalties.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
        penaltiesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: penalties.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    penalties.form = penaltiesForm
/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
export const weaponsBan = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: weaponsBan.url(options),
    method: 'get',
})

weaponsBan.definition = {
    methods: ["get","head"],
    url: '/dashboard/weapons-ban',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
weaponsBan.url = (options?: RouteQueryOptions) => {
    return weaponsBan.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
weaponsBan.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: weaponsBan.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
weaponsBan.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: weaponsBan.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
    const weaponsBanForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: weaponsBan.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
        weaponsBanForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: weaponsBan.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
        weaponsBanForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: weaponsBan.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    weaponsBan.form = weaponsBanForm
/**
* @see \App\Http\Controllers\HomeController::getCategoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
export const getCategoryPersonnel = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getCategoryPersonnel.url(options),
    method: 'get',
})

getCategoryPersonnel.definition = {
    methods: ["get","head"],
    url: '/api/dashboard/category-personnel',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::getCategoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
getCategoryPersonnel.url = (options?: RouteQueryOptions) => {
    return getCategoryPersonnel.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::getCategoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
getCategoryPersonnel.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getCategoryPersonnel.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::getCategoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
getCategoryPersonnel.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getCategoryPersonnel.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::getCategoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
    const getCategoryPersonnelForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getCategoryPersonnel.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::getCategoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
        getCategoryPersonnelForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getCategoryPersonnel.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::getCategoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
        getCategoryPersonnelForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getCategoryPersonnel.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getCategoryPersonnel.form = getCategoryPersonnelForm
const HomeController = { home, leaves, evaluation, evaluationReport, evaluationData, getStatistics, distributionReport, updateDailyStatistic, fullForce, drivers, penalties, weaponsBan, getCategoryPersonnel }

export default HomeController