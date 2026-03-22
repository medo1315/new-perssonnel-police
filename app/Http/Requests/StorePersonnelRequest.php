<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePersonnelRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // Basic Info
            'name' => 'required|string|max:255',
            'rank_id' => 'nullable|exists:ranks,id',
            'police_number' => 'nullable|string|max:255',
            'excel_m' => 'nullable|string',
            'birth_date' => 'nullable|date|before_or_equal:today',
            'hire_date' => 'nullable|date|before_or_equal:today',
            'last_promotion_date' => 'nullable|date|before_or_equal:today',
            'last_decision_number' => 'nullable|string|max:255',
            'image' => 'nullable|string',
            
            // Job Info
            'assigned_work' => 'nullable|string|max:255',
            'department_id' => 'nullable|exists:departments,id',
            'sub_department_id' => 'nullable|exists:sub_departments,id',
            'officer_candidate_nominee' => 'boolean',
            'batch_number' => 'nullable|string|max:255',
            'seniority_order' => 'nullable|string|max:255',
            'seniority_graduation_year' => 'nullable|integer|min:1900|max:2100',
            'seniority_additional_field' => 'nullable|string|max:255',
            'insurance_number' => 'nullable|string|max:255',
            'confirmation_decision_date' => 'nullable|date',
            'first_extension' => 'boolean',
            'second_extension' => 'boolean',
            'confirmation_date_after_extension' => 'nullable|date',
            'military_trustees' => 'boolean',
            'trustees_appointment' => 'nullable|date',
            'trustees_batch_number' => 'nullable|string|max:255',
            'trustees_seniority_order' => 'nullable|string|max:255',
            'trustees_seniority_graduation_year' => 'nullable|integer|min:1900|max:2100',
            'trustees_seniority_additional_field' => 'nullable|string|max:255',
            'trustees_confirmation_date' => 'nullable|date',
            'trustees_first_extension' => 'boolean',
            'trustees_second_extension' => 'boolean',
            'trustees_confirmation_after_extension' => 'nullable|date',
            'job_notes' => 'nullable|string',
            
            // Personal Info
            'national_id' => 'nullable|string|max:255',
            'mother_name' => 'nullable|string|max:255',
            'birth_place' => 'nullable|string|max:255',
            'governorate_id' => 'nullable|exists:governates,id',
            'gender' => 'nullable|in:male,female',
            'religion' => 'nullable|in:muslim,christian',
            'marital_status' => 'nullable|in:single,married,married_with_dependents',
            'children_count' => 'nullable|integer|min:0',
            'phone1' => 'nullable|string|max:255',
            'phone2' => 'nullable|string|max:255',
            'blood_type' => 'nullable|string|max:10',
            'detailed_address' => 'nullable|string',
            'id_card_image' => 'nullable|string',
            'license_image' => 'nullable|string',
            'license_start_date' => 'nullable|date',
            'license_expiry_date' => 'nullable|date',
            'is_driver' => 'boolean',
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'name.required' => 'الاسم مطلوب',
            'birth_date.before_or_equal' => 'خطأ في التاريخ',
            'hire_date.before_or_equal' => 'خطأ في التاريخ',
        ];
    }
}
