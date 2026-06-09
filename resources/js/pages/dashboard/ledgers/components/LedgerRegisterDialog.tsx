import { useState, useCallback, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Save, Info, Paperclip, Upload, X, FileText, Check } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import MyAsyncSelect from '@/components/ui/myComponent/myAsyncSelect';
import type { LedgerAttachment, LedgerDefinition, LedgerEntry, LedgerField, Personnel } from '../../../../types';
import { toArabicNumerals, fromArabicNumerals, formatDateForInput } from '@/lib/utils';
import { ReactSelect } from '@/components/ui/react-select-wrapper';
import AsyncSelect from 'react-select/async';
import { MyDatePicker } from '@/components/ui/myComponent/MyDatePicker';
import { highlightOptionLabel } from '@/lib/highlightMatch';
import { ReminderSection } from '@/components/ReminderSection';
import { Checkbox } from '@/components/ui/checkbox';
import { ScannerButton } from '@/components/ScannerButton';

// Constants
const PERSONNEL_AUTOFILL_FIELDS = new Set([
  'fullName',
  'rank',
  'policeNumber',
  'unit',
  'workUnit',
  'workplace',
  'workLocation',
  'birthDate',
  'hireDate',
  'appointmentDate',
  'current_rank',
  'destinationEntity',
]);

const FIELD_LAYOUT_OVERRIDES: Record<string, string> = {
  serialNumber: 'xl:col-span-1',
};

const isFileValue = (value: unknown): value is File =>
  typeof File !== 'undefined' && value instanceof File;

const isLedgerAttachment = (value: unknown): value is LedgerAttachment =>
  Boolean(
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    'path' in value &&
    'original_name' in value,
  );

const appendFormDataValue = (formData: FormData, key: string, value: unknown) => {
  if (value === undefined || value === null) {
    return;
  }

  if (isFileValue(value)) {
    formData.append(key, value);
    return;
  }

  if (Array.isArray(value) || (typeof value === 'object' && value !== null)) {
    formData.append(key, JSON.stringify(value));
    return;
  }

  formData.append(key, String(value));
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return `${toArabicNumerals(0)} Bytes`;
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${toArabicNumerals(parseFloat((bytes / Math.pow(k, i)).toFixed(2)))} ${sizes[i]}`;
};

interface LedgerRegisterDialogProps {
  open: boolean;
  ledger: LedgerDefinition | null;
  entry?: LedgerEntry | null;

  entryIndex?: number | null;
  onClose: () => void;
  onRefresh?: () => void;
  mode?: 'create' | 'view';
  initialPersonId?: string;
}

export function LedgerRegisterDialog({
  open,
  ledger,
  entry = null,
  entryIndex = null,
  onClose,
  onRefresh,
  mode = 'create',
  initialPersonId,
}: LedgerRegisterDialogProps) {
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [selectedPersonnelId, setSelectedPersonnelId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [personnelMultiInput, setPersonnelMultiInput] = useState<Record<string, string>>({});
  const [nextSerialNumber, setNextSerialNumber] = useState(1);
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const [allSubDepartments, setAllSubDepartments] = useState<{ value: string; label: string }[]>([]);

  const [enableReminder, setEnableReminder] = useState(false);
  const [remindAt, setRemindAt] = useState('');
  const [remindTime, setRemindTime] = useState('');
  const [frequency, setFrequency] = useState('once');
  const isViewMode = mode === 'view';
  const [selectedPersonnelOptions, setSelectedPersonnelOptions] = useState<any[]>([]);
  // Fetch next serial number when ledger changes
  useEffect(() => {
    if (ledger) {
      fetch(`/api/ledgers/${ledger.id}/entries/count`)
        .then(res => res.json())
        .then(data => setNextSerialNumber(data.nextSerialNumber || 1))
        .catch(() => setNextSerialNumber(1));
    }
  }, [ledger]);

  // Fetch personnel data
  // Fetch personnel data
  useEffect(() => {
    const url = initialPersonId ? `/api/personnel?include_transferred=1` : '/api/personnel';
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setPersonnel(data.data || []);
      })
      .catch((error) => {
        setPersonnel([]);
      });
  }, [initialPersonId]);

  // Fetch all sub-departments for selection (used in secondment ledgers)
  useEffect(() => {
    if (open && ledger && [
      'internal-delegation-ledger',
      'external-delegation-ledger'
    ].includes(ledger.id)) {
      axios.get('/api/departments/sub-departments-list')
        .then(res => {
          const options = (res.data || []).map((dept: any) => ({
            value: dept.name,
            label: dept.name
          }));
          setAllSubDepartments(options);
        })
        .catch(err => console.error('Failed to fetch departments', err));
    }
  }, [open, ledger]);

  const prepareDefaultFormValues = useCallback(
    (targetLedger: LedgerDefinition) => {
      const defaults: Record<string, any> = {};
      targetLedger?.fields?.forEach((field: LedgerField) => {
        if (field.key === 'serialNumber') {
          defaults[field.key] = String(nextSerialNumber);
        } else if (field.type === 'multi-select' || field.type === 'personnel-multi-select') {
          defaults[field.key] = [];
        } else {
          defaults[field.key] = '';
        }
      });
      defaults.notes = '';
      return defaults;
    },
    [nextSerialNumber],
  );

  useEffect(() => {
    if (ledger && open) {
      if (entry) {
        const initialValues: Record<string, any> = {};
        ledger?.fields?.forEach((field: LedgerField) => {
          if (field.type === 'multi-select') {
            const raw = entry[field.key];
            if (Array.isArray(raw)) {
              initialValues[field.key] = raw;
            } else if (typeof raw === 'string' && raw.trim()) {
              initialValues[field.key] = raw.split(',').map((s: string) => s.trim());
            } else {
              initialValues[field.key] = [];
            }
          } else if (field.type === 'personnel-multi-select') {
            const raw = entry[field.key];
            const options = Array.isArray(raw) ? raw : [];
            initialValues[field.key] = options;
            initialValues.attendeesCount = options.length;
          } else if (field.key === 'serialNumber') {
            const sn = entry.serialNumber ?? entry.serial_number ?? entry[field.key] ?? entry.id;
            initialValues[field.key] = (sn !== undefined && sn !== null) ? String(sn) : '';
          } else {
            initialValues[field.key] = entry[field.key] ?? '';
          }
        });
        initialValues.notes = entry.notes ?? '';
        setFormValues(initialValues);

        // Initialize reminder if it exists
        if (entry.reminder) {
          setEnableReminder(true);
          const dt = new Date(entry.reminder.remind_at);
          if (!isNaN(dt.getTime())) {
            const y = dt.getFullYear();
            const m = String(dt.getMonth() + 1).padStart(2, '0');
            const d = String(dt.getDate()).padStart(2, '0');
            const h = String(dt.getHours()).padStart(2, '0');
            const min = String(dt.getMinutes()).padStart(2, '0');
            setRemindAt(`${y}-${m}-${d}`);
            setRemindTime(`${h}:${min}`);
          }
          setFrequency(entry.reminder.frequency || 'once');
        } else {
          setEnableReminder(false);
          setRemindAt('');
          setRemindTime('');
          setFrequency('once');
        }

        // Auto-select person if personId is present
        const effectivePersonId = entry.personId || entry.person_id || (entry.person && entry.person.id);
        const personName = entry.person_name || entry.fullName || (entry.person && entry.person.name);
        const policeNumber = entry.person_police_number || entry.policeNumber || (entry.person && entry.person.police_number);

        if (effectivePersonId && personName) {
          const option = {
            value: String(effectivePersonId),
            label: `${personName}${policeNumber ? ` (${toArabicNumerals(policeNumber)})` : ''}`
          };
          setSelectedPersonnelId(String(effectivePersonId));
          setSelectedPersonnelOptions([option]);
        } else if (effectivePersonId) {
          setSelectedPersonnelId(String(effectivePersonId));
          // If we have ID but no name, we might need to fetch it or rely on the fallback search
        } else {
          // Fallback to searching by police number or name if no explicit link exists
          const searchPoliceNumber = entry.policeNumber;
          const searchFullName = entry.fullName;

          if (searchPoliceNumber || searchFullName) {
            const searchTerm = searchPoliceNumber || searchFullName;
            fetch(`/api/personnel?search=${encodeURIComponent(String(searchTerm))}`)
              .then(res => res.json())
              .then(data => {
                const results = data.data || [];
                const matchedPerson = results.find((p: any) =>
                  (searchPoliceNumber && String(p.police_number) === String(searchPoliceNumber)) ||
                  (searchFullName && p.name === searchFullName)
                );
                if (matchedPerson) {
                  setSelectedPersonnelId(matchedPerson.id);
                  setSelectedPersonnelOptions([{
                    value: matchedPerson.id,
                    label: `${matchedPerson.name}${matchedPerson.rank ? ` – ${matchedPerson.rank}` : ''}${matchedPerson.police_number ? ` (${toArabicNumerals(matchedPerson.police_number)})` : ''}`
                  }]);
                }
              })
              .catch(() => { });
          }
        }
      } else {
        const defaults = prepareDefaultFormValues(ledger);
        setFormValues(defaults);
        setSelectedPersonnelId(null);
        setSelectedPersonnelOptions([]);
      }
    }
    if (!open) {
      setFormValues({});
      setSelectedPersonnelId(null);
      setPersonnelMultiInput({});
      setSelectedPersonnelOptions([]);
    }
  }, [ledger, open, entry, prepareDefaultFormValues]);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isViewMode) {
        onClose();
        return;
      }
      if (!ledger) return;

      const isEditing = entryIndex !== null && entry;

      const missingRequired = ledger?.fields?.filter((field: LedgerField) => {
        if (!field.required) return false;
        // If a person is selected, skip validation for personnel-specific autofilled fields because the server handles them
        const isPersonSelected = !!selectedPersonnelId || selectedPersonnelOptions.length > 0;
        if (isPersonSelected && PERSONNEL_AUTOFILL_FIELDS.has(field.key)) {
          return false;
        }
        return !String(formValues[field.key] ?? '').trim();
      });

      if (missingRequired.length > 0) {
        toast.error(
          `الرجاء استكمال الحقول التالية: ${missingRequired
            .map((field: LedgerField) => field.label)
            .join('، ')}`,
        );
        return;
      }

      // Date validation for Absent Personnel Ledger
      if (ledger.id === 'absent-personnel-ledger' && formValues.absenceDate && formValues.returnDate) {
        const start = new Date(formValues.absenceDate);
        const end = new Date(formValues.returnDate);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end < start) {
          toast.error('عفواً: تاريخ العودة لا يمكن أن يكون قبل تاريخ الانقطاع');
          return;
        }
      }

      // Date validation for Leave Ledgers (fromDate/toDate)
      const leaveLedgers = ['special-leave-ledger', 'annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger'];
      if (leaveLedgers.includes(ledger.id) && formValues.fromDate && formValues.toDate) {
        const start = new Date(formValues.fromDate);
        const end = new Date(formValues.toDate);
        if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end < start) {
          toast.error('عفواً: تاريخ النهاية لا يمكن أن يكون قبل تاريخ البداية');
          return;
        }
      }

      const sanitizedEntry = ledger?.fields?.reduce<Record<string, any>>((acc: Record<string, any>, field: LedgerField) => {
        let rawValue = formValues[field.key];

        // Handle ReactSelect objects where value is nested
        if (rawValue && typeof rawValue === 'object' && 'value' in rawValue && !Array.isArray(rawValue)) {
          rawValue = rawValue.value;
        }

        if (field.type === 'multi-select' || field.type === 'personnel-multi-select') {
          acc[field.key] = Array.isArray(rawValue) ? rawValue : [];
        } else if (field.type === 'attachment') {
          if (isFileValue(rawValue)) {
            acc[field.key] = rawValue;
          } else if (!isEditing && isLedgerAttachment(rawValue)) {
            acc[field.key] = rawValue;
          }
        } else {
          // Convert to string and trim - handle numbers and other types
          const stringValue = rawValue !== undefined && rawValue !== null ? String(rawValue) : '';
          acc[field.key] = stringValue.trim();
        }
        return acc;
      }, {});

      if (!isEditing && ledger?.fields?.some((field: LedgerField) => field.key === 'serialNumber')) {
        sanitizedEntry.serialNumber = String(nextSerialNumber);
      }

      try {
        // More robust check: use entry.id if available, otherwise use entryIndex
        const entryId = entry?.id || entryIndex;

        const submitData: any = {
          ...sanitizedEntry,
          personId: selectedPersonnelId,
          notes: formValues.notes,
          enableReminder,
          remindAt: enableReminder ? `${remindAt}T${remindTime}:00` : null,
          frequency: enableReminder ? frequency : null,
        };

        if (selectedPersonnelOptions.length > 1) {
          submitData.personIds = selectedPersonnelOptions.map(opt => opt.value);
        }

        const hasFileAttachment = Object.values(submitData).some((value) => isFileValue(value));

        if (hasFileAttachment) {
          const formData = new FormData();

          Object.entries(submitData).forEach(([key, value]) => {
            if (key === 'personIds' && Array.isArray(value)) {
              value.forEach(id => formData.append('personIds[]', id));
            } else {
              appendFormDataValue(formData, key, value);
            }
          });

          if (isEditing && entryId) {
            formData.append('_method', 'PUT');
            const response = await axios.post(
              `/api/ledgers/${ledger.id}/entries/${entryId}`,
              formData,
              {
                headers: {
                  'Content-Type': 'multipart/form-data',
                },
              },
            );

            if (response.data?.success) {
              toast.success(response.data?.message || 'تم تحديث القيد بنجاح');
              onRefresh?.();
              onClose();
            } else {
              toast.error(response.data?.message || 'فشل تحديث القيد');
              console.error('Update error:', response.data);
            }
          } else {
            const response = await axios.post(
              `/api/ledgers/${ledger.id}/entries`,
              formData,
              {
                headers: {
                  'Content-Type': 'multipart/form-data',
                },
              },
            );

            if (response.data?.success) {
              toast.success(response.data?.message || 'تم حفظ القيد في الدفتر بنجاح');
              setNextSerialNumber((prev: number) => prev + 1);
              setFormValues(prepareDefaultFormValues(ledger));
              setSelectedPersonnelId(null);
              onRefresh?.();
              onClose();
            } else {
              toast.error(response.data?.message || 'فشل حفظ القيد');
              console.error('Create error:', response.data);
            }
          }

          return;
        }

        if (isEditing && entryId) {
          // Update existing entry
          const response = await axios.put(
            `/api/ledgers/${ledger.id}/entries/${entryId}`,
            submitData,
          );

          if (response.data?.success) {
            toast.success(response.data?.message || 'تم تحديث القيد بنجاح');
            onRefresh?.();
            onClose();
          } else {
            toast.error(response.data?.message || 'فشل تحديث القيد');
            console.error('Update error:', response.data);
          }
        } else {
          // Create new entry
          const response = await axios.post(
            `/api/ledgers/${ledger.id}/entries`,
            submitData,
          );

          if (response.data?.success) {
            toast.success(response.data?.message || 'تم حفظ القيد في الدفتر بنجاح');
            setNextSerialNumber((prev: number) => prev + 1);
            setFormValues(prepareDefaultFormValues(ledger));
            setSelectedPersonnelId(null);
            onRefresh?.();
            onClose();
          } else {
            toast.error(response.data?.message || 'فشل حفظ القيد');
            console.error('Create error:', response.data);
          }
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'حدث خطأ أثناء حفظ القيد';
        toast.error(errorMessage);
        console.error('Error saving entry:', error);
      }
    },
    [ledger, formValues, entry, entryIndex, nextSerialNumber, selectedPersonnelId, prepareDefaultFormValues, onClose, onRefresh, isViewMode, enableReminder, remindAt, remindTime, frequency, selectedPersonnelOptions],
  );

  const personnelOptions = useMemo(
    () =>
      personnel.map((person: Personnel) => ({
        value: person.id,
        label: `${person.name}${person.rank ? ` – ${person.rank}` : ''}${person.policeNumber ? ` (${toArabicNumerals(person.policeNumber)})` : ''}`,
      })),
    [personnel],
  );

  const filteredOptions = useMemo(() => {
    if (!searchTerm) return personnelOptions;

    const normalizedSearch = searchTerm.toLowerCase();
    return personnelOptions.filter(option => {
      const normalizedLabel = option.label.toLowerCase();
      // البحث في الاسم والدرجة
      if (normalizedLabel.includes(normalizedSearch)) {
        return true;
      }
      // البحث في رقم الشرطة
      const person = personnel.find((p: Personnel) => p.id === option.value);
      if (person && person.policeNumber) {
        const normalizedPoliceNumber = person.policeNumber.toString().toLowerCase();
        return normalizedPoliceNumber.includes(normalizedSearch);
      }
      return false;
    });
  }, [personnelOptions, searchTerm, personnel]);

  const ledgerHasPersonnelLink = useMemo(
    () => {
      const hasLink = ledger && ledger.fields ? ledger.fields.some((field: LedgerField) => field.key === 'fullName') : false;
      return hasLink;
    },
    [ledger],
  );

  // Calculation for Duration (المدة)
  const durationInDays = useMemo(() => {
    // For absent-personnel-ledger (absenceDate/returnDate)
    if (ledger?.id === 'absent-personnel-ledger' && formValues.absenceDate && formValues.returnDate) {
      const start = new Date(formValues.absenceDate);
      const end = new Date(formValues.returnDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
      }
    }

    // For leave ledgers (fromDate/toDate)
    const leaveLedgers = ['special-leave-ledger', 'annual-leave-ledger', 'emergency-leave-ledger', 'sick-leave-ledger'];
    if (ledger?.id && leaveLedgers.includes(ledger.id) && formValues.fromDate && formValues.toDate) {
      const start = new Date(formValues.fromDate);
      const end = new Date(formValues.toDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
        return diffDays;
      }
    }

    return null;
  }, [ledger, formValues.absenceDate, formValues.returnDate, formValues.fromDate, formValues.toDate]);

  const handlePersonnelSelect = useCallback(
    (selection: any) => {
      if (!ledger) return;

      const options = Array.isArray(selection) ? selection : (selection ? [selection] : []);
      setSelectedPersonnelOptions(options);

      if (options.length === 0) {
        setSelectedPersonnelId(null);
        setFormValues((previous) => {
          const next = { ...previous };
          PERSONNEL_AUTOFILL_FIELDS.forEach((fieldId) => {
            if (ledger?.fields?.some((field: LedgerField) => field.key === fieldId)) {
              next[fieldId] = '';
            }
          });
          return next;
        });
        return;
      }

      if (options.length > 1) {
        // Multi-select mode
        setSelectedPersonnelId(options[0].value);
        
        // Clear individual autofill fields because they differ per person
        setFormValues((previous) => {
          const next = { ...previous };
          PERSONNEL_AUTOFILL_FIELDS.forEach((fieldId) => {
            if (ledger?.fields?.some((field: LedgerField) => field.key === fieldId)) {
              next[fieldId] = '';
            }
          });
          return next;
        });
        return;
      }

      // Single select mode (exactly one person)
      const personId = options[0].value;

      // Fetch person data from API
      fetch(`/api/personnel/${personId}`)
        .then(response => response.json())
        .then((data: any) => {
          const person = data.data;
          if (!person) return;

          setSelectedPersonnelId(personId);
          setSearchTerm(''); // مسح البحث بعد الاختيار
          setFormValues((previous) => {
            const next = { ...previous };
            next.fullName = person.name ?? '';

            const isExternal = ledger?.id === 'external-delegation-ledger' 
              || ledger?.id === 'foreign-ministry-secondment-ledger'
              || ledger?.id === 'external-departments-transfers-ledger';

            const defaultWorkUnit = isExternal 
              ? (person.department ?? person.subDepartment ?? person.assignedWork)
              : (person.subDepartment ?? person.department ?? person.assignedWork);

            // Map all personnel fields to form fields
            const fieldMappings: Record<string, string | undefined> = {
              'rank': person.rank,
              'policeNumber': String(person.police_number ?? person.policeNumber ?? ''),
              'unit': defaultWorkUnit,
              'workUnit': defaultWorkUnit,
              'workplace': defaultWorkUnit,
              'destinationEntity': defaultWorkUnit,
              'workLocation': person.subDepartment,
              'birthDate': formatDateForInput(person.birthDate),
              'hireDate': formatDateForInput(person.hireDate),
              'appointmentDate': formatDateForInput(person.hireDate),
              'department': person.department,
              'current_rank': person.rank?.title ?? person.rank,
              'subDepartment': person.subDepartment,
              'assignedWork': person.assignedWork,
            };

            // Fill all available fields
            Object.entries(fieldMappings).forEach(([fieldKey, fieldValue]) => {
              if (ledger?.fields?.some((field: LedgerField) => field.key === fieldKey)) {
                next[fieldKey] = fieldValue ?? '';
              }
            });

            return next;
          });
        })
        .catch((error) => {
          console.error('Error fetching person:', error);
        });
    },
    [ledger],
  );

  // Auto-calculate liftDate for weapons-ban-medical-ledger
  useEffect(() => {
    if (ledger?.id === 'weapons-ban-medical-ledger' && formValues.banDate && formValues.duration) {
      const banDate = new Date(formValues.banDate);
      if (!isNaN(banDate.getTime())) {
        const durationMonths = parseInt(formValues.duration.value || formValues.duration);
        if (!isNaN(durationMonths)) {
          const liftDate = new Date(banDate);
          liftDate.setMonth(liftDate.getMonth() + durationMonths);

          // Format to yyyy-mm-dd
          const formattedLiftDate = formatDateForInput(liftDate);

          // Only auto-fill if the field is currently empty to respect manual entries or preserved data
          if (!formValues.liftDate && formattedLiftDate) {
            setFormValues(prev => ({ ...prev, liftDate: formattedLiftDate }));
          }
        }
      }
    }
  }, [ledger?.id, formValues.banDate, formValues.duration]); // Removed formValues.liftDate from deps to prevent loops/overwrites

  // Auto-calculate evaluation (التقدير) from score (الدرجة) for secret-reports-ledger
  useEffect(() => {
    if (ledger?.id === 'secret-reports-ledger') {
      const score = parseFloat(String(formValues.score ?? '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
      let evaluation = '';
      if (!isNaN(score)) {
        if (score >= 90 && score <= 100) evaluation = 'ممتاز';
        else if (score >= 70 && score <= 89) evaluation = 'جيد';
        else if (score >= 50 && score <= 69) evaluation = 'متوسط';
        else if (score >= 40 && score <= 49) evaluation = 'دون المتوسط';
        else if (score >= 0 && score <= 39) evaluation = 'ضعيف';
      }
      if (formValues.evaluation !== evaluation) {
        setFormValues(prev => ({ ...prev, evaluation }));
      }
    }
  }, [ledger?.id, formValues.score]);
  // Auto-calculate renewalDate for medical-decisions-ledger
  useEffect(() => {
    if (ledger?.id === 'medical-decisions-ledger' && formValues.lastDecisionDate) {
      // Sync announcementDate with lastDecisionDate (only if empty)
      if (!formValues.announcementDate) {
        setFormValues(prev => ({ ...prev, announcementDate: formValues.lastDecisionDate }));
      }

      // Also calculate renewalDate if duration is provided and renewalDate is empty
      if (formValues.decisionDuration && !formValues.renewalDate) {
        const startDate = new Date(formValues.lastDecisionDate);
        if (!isNaN(startDate.getTime())) {
          const durationMonths = parseInt(formValues.decisionDuration.value || formValues.decisionDuration);
          if (!isNaN(durationMonths)) {
            const renewalDate = new Date(startDate);
            renewalDate.setMonth(renewalDate.getMonth() + durationMonths);

            // Format to yyyy-mm-dd
            const formattedRenewalDate = formatDateForInput(renewalDate);

            if (formValues.renewalDate !== formattedRenewalDate) {
              setFormValues(prev => ({ ...prev, renewalDate: formattedRenewalDate }));
            }
          }
        }
      }
    }
  }, [ledger?.id, formValues.lastDecisionDate, formValues.decisionDuration]); // Removed targets from deps
  // Auto-select person when initialPersonId is provided (for new entries)
  useEffect(() => {
    if (open && ledger && !entry && initialPersonId) {
      // Fetch single person data to construct the full option and select them
      fetch(`/api/personnel/${initialPersonId}`)
        .then(res => res.json())
        .then(data => {
          const person = data.data;
          if (person) {
            const option = {
              value: String(person.id),
              label: `${person.name}${person.rank ? ` – ${person.rank}` : ''}${person.police_number || person.policeNumber ? ` (${toArabicNumerals(person.police_number || person.policeNumber)})` : ''}`
            };
            handlePersonnelSelect(option);
          }
        })
        .catch(err => console.error("Error auto-selecting person:", err));
    }
  }, [open, ledger, entry, initialPersonId, handlePersonnelSelect]);

  // Add keyboard shortcuts to close the modal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!open) return;

      // Close on Escape
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const entityOptions = useMemo(() => {
    const departments = Array.from(
      new Set(
        (personnel || [])
          .map((p: Personnel) => p.subDepartment)
          .filter((dept): dept is string => Boolean(dept))
      )
    ).map((dept: string) => ({ value: dept, label: dept }));

    return departments;
  }, [personnel]);

  const renderField = (field: LedgerField) => {
    if (field.key === 'old_promotion_date') {
      return null;
    }
    const rawValue = formValues[field.key];
    const value = field.type === 'multi-select'
      ? (Array.isArray(rawValue) ? rawValue : [])
      : (rawValue ?? '');

    // Label overrides for secondment ledgers
    let fieldLabel = field.label;
    if (ledger && [
      'internal-delegation-ledger',
      'external-delegation-ledger',
      'foreign-ministry-secondment-ledger'
    ].includes(ledger.id)) {
      if (field.key === 'delegationFrom' || field.key === 'secondmentStartDate') fieldLabel = 'تاريخ القرار';
      if (field.key === 'delegationTo' || field.key === 'secondmentEndDate') fieldLabel = 'تاريخ انتهاء القرار';
      if (field.key === 'delegatedUnit') fieldLabel = 'إلى (جهة الانتداب)';
      if (field.key === 'workUnit') fieldLabel = 'من (جهة العمل)';
    }

    const requiredMark = field.required ? <span className="text-red-500 mr-1">*</span> : null;
    const wrapperClass = field.type === 'textarea' ? 'md:col-span-3' : (FIELD_LAYOUT_OVERRIDES[field.key] ?? 'xl:col-span-1');
    const isReadOnly = isViewMode || field.key === 'serialNumber' || !!field.meta?.readonly;
    const isFieldDisabled = !!field.meta?.disabled;
    const isPersonnelAutofillField =
      ledgerHasPersonnelLink && PERSONNEL_AUTOFILL_FIELDS.has(field.key);
    const isSerialNumberField = field.key === 'serialNumber';
    const isAutoSyncedField = ledger?.id === 'medical-decisions-ledger' && field.key === 'announcementDate';
    const isMedicalWeaponsBanDetailField =
      ledger?.id === 'medical-decisions-ledger' &&
      ['banReason', 'duration', 'liftDate'].includes(field.key);
    const isWeaponsBanChecked =
      formValues.removeFromWeaponsBan === true ||
      formValues.removeFromWeaponsBan === 1 ||
      formValues.removeFromWeaponsBan === '1';
    // Hide auto-synced fields from the form display
    if (isAutoSyncedField) {
      return null;
    }

    if (isMedicalWeaponsBanDetailField && !isWeaponsBanChecked) {
      return null;
    }

    const inputDisabled = isReadOnly || isPersonnelAutofillField || isFieldDisabled;

    // Generic conditional field rendering (meta.conditional)
    if (field.meta?.conditional) {
      const condition = field.meta.conditional;
      const dependentValue = formValues[condition.field];
      // Support ReactSelect objects where value is nested
      const actualValue = dependentValue && typeof dependentValue === 'object' && 'value' in dependentValue
        ? dependentValue.value
        : dependentValue;
      if (actualValue !== condition.value) {
        return null;
      }
    }

    // Conditional rendering for partial disability percentage
    if (field.key === 'partialDisabilityPercentage') {
      const injuryType = formValues['injuryCalculationType'];
      // Only show if injury type is partial disability
      if (injuryType !== 'partial-disability') {
        return null; // Don't render this field
      }
    }

    // Hide delegation reason for secondment ledgers as requested
    if (field.key === 'delegationReason' && [
      'internal-delegation-ledger',
      'external-delegation-ledger',
      'foreign-ministry-secondment-ledger'
    ].includes(ledger?.id || '')) {
      return null;
    }

    // Hide decisionDate to avoid repetition with delegationFrom/secondmentStartDate which we renamed to 'تاريخ القرار'
    if (field.key === 'decisionDate' && [
      'internal-delegation-ledger',
      'external-delegation-ledger',
      'foreign-ministry-secondment-ledger'
    ].includes(ledger?.id || '')) {
      return null;
    }

    if (field.key === 'fullName' && ledgerHasPersonnelLink) {
      // تحضير القيمة الحالية لعرضها في البحث
      const fullNameValue = formValues['fullName'] || '';
      const policeNumberValue = formValues['policeNumber'] || '';

      const isBulkMode = selectedPersonnelOptions.length > 1;
      const selectedOption = !isViewMode
        ? selectedPersonnelOptions 
        : (selectedPersonnelId && (fullNameValue || policeNumberValue) ? {
            value: selectedPersonnelId,
            label: `${fullNameValue} - ${toArabicNumerals(policeNumberValue)}`
          } : null);

      return (
        <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
          <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
            {requiredMark}
            {fieldLabel}
          </Label>
          <MyAsyncSelect
            placeholder={field.placeholder ?? 'ابحث عن فرد...'}
            value={selectedOption}
            isMulti={!isViewMode}
            isDisabled={isViewMode}
            onChange={(selection) => handlePersonnelSelect(selection)}
            loadOptions={(inputValue, callback) => {
              if (!inputValue) {
                callback([]);
                return;
              }

              const url = `/api/personnel?search=${encodeURIComponent(inputValue)}${initialPersonId ? '&include_transferred=1' : ''}`;
              fetch(url)
                .then(response => response.json())
                .then((data: any) => {
                  const options = (data.data || []).map((person: Personnel) => ({
                    value: person.id,
                    label: `${person.name} - ${toArabicNumerals(person.police_number)}`,
                    person: person, // Store full person data for autofill
                  }));
                  callback(options);
                })
                .catch((error) => {
                  console.error('Error searching personnel:', error);
                  callback([]);
                });
            }}
          />
          {isBulkMode && (
            <p className="text-[10px] text-primary mt-1 pr-1 font-medium italic">
              * تم تفعيل وضع التسجيل الجماعي. سيتم جلب البيانات تلقائياً لكل فرد.
            </p>
          )}
        </div>
      );
    }

    if (field.key === 'fullName') {
      return (
        <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
          <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
            {requiredMark}
            {fieldLabel}
          </Label>
          <Input
            id={`ledger-field-${field.key}`}
            type="text"
            value={value}
            onChange={(event) =>
              setFormValues((previous) => ({ ...previous, [field.key]: event.target.value }))
            }
            placeholder={field.placeholder}
            required={field.required}
            className="text-right w-full h-9"
          />
        </div>
      );
    }

    // Force Input for delegatedUnit in foreign-ministry-secondment-ledger
    // or Select for other delegation ledgers
    if (field.key === 'delegatedUnit' && [
      'internal-delegation-ledger',
      'external-delegation-ledger',
      'foreign-ministry-secondment-ledger'
    ].includes(ledger?.id || '')) {
      if (ledger?.id === 'internal-delegation-ledger') {
        return (
          <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {fieldLabel}
            </Label>
            <ReactSelect
              options={allSubDepartments}
              value={value}
              onChange={(selected: any) =>
                setFormValues((previous) => ({ ...previous, [field.key]: selected }))
              }
              isDisabled={inputDisabled}
              placeholder="اختر الجهة المنتدب إليها..."
              isRtl={true}
              isSearchable={true}
              className="react-select-container text-right h-9"
              classNamePrefix="react-select"
              styles={{
                control: (base) => ({
                  ...base,
                  minHeight: '36px',
                  borderRadius: '0.375rem',
                  borderColor: '#e2e8f0',
                }),
              }}
            />
          </div>
        );
      }

      return (
        <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
          <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
            {requiredMark}
            {fieldLabel}
          </Label>
          <Input
            id={`ledger-field-${field.key}`}
            type="text"
            value={value}
            onChange={(event) =>
              setFormValues((previous) => ({ ...previous, [field.key]: event.target.value }))
            }
            placeholder={field.placeholder ?? "أدخل الجهة المنتدب إليها..."}
            required={field.required}
            disabled={inputDisabled}
            className="text-right w-full h-9"
          />
        </div>
      );
    }

    switch (field.type) {
      case 'textarea':
        return (
          <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {fieldLabel}
            </Label>
            <Textarea
              id={`ledger-field-${field.key}`}
              value={value}
              onChange={(event) =>
                setFormValues((previous) => ({ ...previous, [field.key]: event.target.value }))
              }
              placeholder={field.placeholder}
              className="text-right w-full h-32"
            />
          </div>
        );
      case 'boolean':
        return (
          <div key={field.key} className={`flex items-center space-x-2 space-x-reverse py-6 w-full ${wrapperClass}`}>
            <Checkbox
              id={`ledger-field-${field.key}`}
              checked={!!value}
              onCheckedChange={(checked) =>
                setFormValues((previous) => ({ ...previous, [field.key]: checked }))
              }
              disabled={inputDisabled}
            />
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700 cursor-pointer">
              {fieldLabel}
              {requiredMark}
            </Label>
          </div>
        );
      case 'select':
        return (
          <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {fieldLabel}
            </Label>
            <ReactSelect
              options={field.options || []}
              value={value}
              onChange={(newValue: any) =>
                setFormValues((previous) => ({ ...previous, [field.key]: newValue }))
              }
              placeholder={field.placeholder ?? 'اختر قيمة'}
              isDisabled={inputDisabled}
              isRtl={true}
              className="text-right"
            />
          </div>
        );
      case 'multi-select':
        return (
          <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {fieldLabel}
            </Label>
            <ReactSelect
              isMulti
              options={field.options || []}
              value={value}
              onChange={(newValue) =>
                setFormValues((previous) => ({ ...previous, [field.key]: newValue }))
              }
              placeholder={field.placeholder ?? 'اختر...'}
            />
          </div>
        );
      case 'personnel-multi-select':
        const selectedOptions = (formValues[field.key] || []) as any[];
        return (
          <div key={field.key} className={`space-y-2 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {field.label}
            </Label>
            <AsyncSelect
              isMulti={true}
              cacheOptions
              loadOptions={(inputValue, callback) => {
                if (!inputValue) {
                  callback([]);
                  return;
                }
                const url = `/api/personnel?search=${encodeURIComponent(inputValue)}${initialPersonId ? '&include_transferred=1' : ''}`;
                fetch(url)
                  .then(response => response.json())
                  .then((data: any) => {
                    const options = (data.data || []).map((person: Personnel) => ({
                      value: person.id,
                      label: `${person.name} - ${toArabicNumerals(person.police_number)}`,
                      person: person
                    }));
                    callback(options);
                  })
                  .catch((error) => {
                    console.error('Error searching personnel:', error);
                    callback([]);
                  });
              }}
              value={selectedOptions}
              inputValue={personnelMultiInput[field.key] || ''}
              onInputChange={(val) => {
                setPersonnelMultiInput((previous) => ({ ...previous, [field.key]: val }));
                return val;
              }}
              onChange={(newOptions: any) => {
                const options = newOptions || [];
                setFormValues((previous) => ({
                  ...previous,
                  [field.key]: options,
                  attendeesCount: options.length
                }));
              }}
              formatOptionLabel={(option: any, { inputValue }: any) =>
                highlightOptionLabel(option.label, inputValue || '')
              }
              placeholder={field.placeholder ?? 'ابحث عن أفراد...'}
              noOptionsMessage={() => 'لم يتم العثور على أفراد'}
              loadingMessage={() => 'جاري البحث...'}
              className="react-select-container text-right"
              classNamePrefix="react-select"
              isRtl={true}
              styles={{
                control: (base) => ({
                  ...base,
                  minHeight: '48px',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  '&:hover': {
                    border: '1px solid #3b82f6',
                  },
                  boxShadow: 'none'
                }),
              }}
            />

            {selectedOptions.length > 0 && (
              <div className="space-y-3 mt-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                    {toArabicNumerals(selectedOptions.length)} فرد
                  </span>
                  <Label className="text-right block text-sm font-bold text-slate-700">
                    الأفراد المختارين
                  </Label>
                </div>
                <div className="flex flex-wrap gap-2 max-h-[180px] overflow-y-auto p-4 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-inner">
                  {selectedOptions.map((option: any) => (
                    <div
                      key={option.value}
                      className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-300 hover:shadow-md transition-all group"
                    >
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{option.label}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = selectedOptions.filter((o: any) => o.value !== option.value);
                          setFormValues((previous) => ({
                            ...previous,
                            [field.key]: updated,
                            attendeesCount: updated.length
                          }));
                        }}
                        className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-right text-xs leading-6 text-slate-500">
              يمكنك اختيار أكثر من فرد وسيتم إنشاء سجل مستقل لكل فرد.
            </p>
          </div>
        );
      case 'searchable-select':
        return (
          <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {field.label}
            </Label>
            <Input
              id={`ledger-field-${field.key}`}
              type="text"
              value={value}
              onChange={(event) =>
                setFormValues((previous) => ({ ...previous, [field.key]: event.target.value }))
              }
              placeholder={field.placeholder ?? 'اختر جهة فرعية...'}
              list={`${field.key}-options`}
              className="text-right w-full h-9"
            />
            <datalist id={`${field.key}-options`}>
              {entityOptions.map((option: { value: string; label: string }) => (
                <option key={option.value} value={option.label} />
              ))}
            </datalist>
          </div>
        );
      case 'default-sub-departments-select':
        return (
          <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {field.label}
            </Label>
            <AsyncSelect
              placeholder={field.placeholder ?? 'اختر الجهة...'}
              value={value ? { value: value, label: value } : null}
              cacheOptions
              defaultOptions
              loadOptions={async (inputValue) => {
                try {
                  const response = await fetch(`/api/departments/default/sub-departments-list`);
                  const data = await response.json();
                  const options = (Array.isArray(data) ? data : []).map((dept: any) => ({
                    value: dept.name,
                    label: dept.name,
                  }));

                  if (!inputValue) return options;
                  return options.filter((o: any) => o.label.includes(inputValue));
                } catch (error) {
                  console.error('Error fetching default sub-departments:', error);
                  return [];
                }
              }}
              onChange={(newOption: any) => {
                setFormValues((previous) => ({
                  ...previous,
                  [field.key]: newOption ? newOption.value : ''
                }));
              }}
              menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
              menuPosition="fixed"
              isRtl={true}
              isDisabled={inputDisabled}
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 99999, pointerEvents: 'auto' }),
                control: (base) => ({
                  ...base,
                  minHeight: '36px',
                  borderRadius: '0.375rem',
                  borderColor: '#e2e8f0',
                  textAlign: 'right',
                }),
                menu: (base) => ({ ...base, textAlign: 'right', zIndex: 99999 }),
              }}
            />
          </div>
        );
      case 'attachment':
        const attachment = isLedgerAttachment(rawValue) ? rawValue : null;
        const selectedFile = isFileValue(rawValue) ? rawValue : null;
        const attachmentUrl = attachment && ledger
          ? `/api/ledgers/${ledger.id}/entries/${entry?.id ?? entryIndex}/attachments/${field.key}`
          : null;
        const inputId = `ledger-field-${field.key}`;

        return (
          <div key={field.key} className="space-y-3 w-full md:col-span-3">
            <Label htmlFor={inputId} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {field.label}
            </Label>

            {!isViewMode && (
              <div className="space-y-3 rounded-lg border-2 border-dashed border-gray-300 bg-slate-50/70 p-4 transition-colors dark:border-gray-600 dark:bg-slate-900/20">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-6 transition-colors hover:border-blue-400 dark:border-gray-600 dark:bg-slate-900/40">
                    <Input
                      id={inputId}
                      type="file"
                      className="hidden"
                      required={field.required && !attachment && !selectedFile}
                      disabled={inputDisabled}
                      onChange={(event) => {
                        const nextFile = event.target.files?.[0] ?? '';
                        setFormValues((previous) => ({
                          ...previous,
                          [field.key]: nextFile,
                        }));
                        event.target.value = '';
                      }}
                    />
                    <label htmlFor={inputId} className="flex cursor-pointer flex-col items-center text-center">
                      <Upload className="mb-2 h-10 w-10 text-gray-400" />
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        انقر لاختيار ملف من الجهاز
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-blue-200 bg-blue-50/30 p-6 transition-colors hover:border-blue-400 dark:border-blue-900/30 dark:bg-blue-900/10">
                    <ScannerButton
                      onCapture={(file) => {
                        setFormValues((previous) => ({
                          ...previous,
                          [field.key]: file,
                        }));
                      }}
                      className="h-full w-full border-0 bg-transparent shadow-none hover:bg-transparent"
                      label="سحب من الماسح الضوئي"
                    />
                    <span className="mt-1 text-[10px] text-blue-600 dark:text-blue-400">سحب مباشر (كاميرا/جهاز)</span>
                  </div>
                </div>

                {selectedFile && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-slate-700">الملف المختار</Label>
                    <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span className="whitespace-nowrap rounded-full bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                            مرفق {toArabicNumerals(1)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-blue-900 dark:text-blue-100">
                              {selectedFile.name}
                            </p>
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                              {formatFileSize(selectedFile.size)}
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setFormValues((previous) => ({
                              ...previous,
                              [field.key]: attachment ?? '',
                            }))
                          }
                          className="h-auto p-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {attachment && !selectedFile && (
              <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3 text-amber-900">
                    <div className="rounded-lg bg-white p-2 text-amber-700">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{attachment.original_name}</p>
                      {attachment.size ? (
                        <p className="text-xs text-amber-700">{formatFileSize(attachment.size)}</p>
                      ) : null}
                    </div>
                  </div>

                  {attachmentUrl && (
                    <a
                      href={attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100"
                    >
                      عرض المرفق
                    </a>
                  )}
                </div>
              </div>
            )}

            {!attachment && !selectedFile && isViewMode && (
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                <Paperclip className="h-4 w-4" />
                لا يوجد مرفق
              </div>
            )}
          </div>
        );
      default:
        const isPersonnelAutofillField =
          ledgerHasPersonnelLink && PERSONNEL_AUTOFILL_FIELDS.has(field.key);
        const isSerialNumberField = field.key === 'serialNumber';

        if (field.type === 'date') {
          return (
            <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
              <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
                {requiredMark}
                {fieldLabel}
              </Label>
              <MyDatePicker
                value={value}
                onChange={(date) =>
                  setFormValues((previous) => ({ ...previous, [field.key]: date }))
                }
                placeholder={field.placeholder}
                disabled={isReadOnly || isPersonnelAutofillField}
              />
            </div>
          );
        }

        if (field.type === 'datetime') {
          return (
            <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
              <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
                {requiredMark}
                {fieldLabel}
              </Label>
              <Input
                id={`ledger-field-${field.key}`}
                type="datetime-local"
                value={value}
                onChange={(event) =>
                  setFormValues((previous) => ({ ...previous, [field.key]: event.target.value }))
                }
                placeholder={field.placeholder}
                disabled={isReadOnly || isPersonnelAutofillField}
                className="text-right w-full h-9"
              />
            </div>
          );
        }

        return (
          <div key={field.key} className={`space-y-1 w-full ${wrapperClass}`}>
            <Label htmlFor={`ledger-field-${field.key}`} className="text-sm font-medium text-slate-700">
              {requiredMark}
              {fieldLabel}
            </Label>
            <Input
              id={`ledger-field-${field.key}`}
              type={(field.type === 'number' && field.key !== 'policeNumber' && field.key !== 'duration' && field.key !== 'serialNumber') ? 'number' : 'text'}
              value={(field.key === 'policeNumber' || field.key === 'duration' || field.key === 'serialNumber') ? toArabicNumerals(value) : value}
              onChange={(event) => {
                const newValue = (field.key === 'policeNumber' || field.key === 'duration' || field.key === 'serialNumber')
                  ? fromArabicNumerals(event.target.value)
                  : event.target.value;
                setFormValues((previous) => ({ ...previous, [field.key]: newValue }));
              }}
              placeholder={field.placeholder}
              required={field.required}
              disabled={field.key === 'serialNumber' || field.key === 'unit' || isPersonnelAutofillField || !!field.meta?.disabled}
              readOnly={field.key === 'serialNumber' || field.key === 'unit' || isPersonnelAutofillField || !!field.meta?.readonly || !!field.meta?.disabled}
              className={`text-right w-full h-9 ${field.key === 'serialNumber' || field.key === 'unit' || isPersonnelAutofillField || !!field.meta?.readonly || !!field.meta?.disabled
                ? 'bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300 cursor-not-allowed'
                : ''
                } ${isSerialNumberField ? ' text-center' : ''}`}
            />
          </div>
        );
    }
  };

  if (!ledger) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="sm:max-w-[900px] max-h-[90vh] flex flex-col overflow-hidden font-cairo"
        dir="rtl"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="text-right shrink-0">
          <DialogTitle className="text-xl font-bold text-slate-800">
            {entry || entryIndex !== null ? 'تعديل بيانات القيد في' : 'تسجيل قيد جديد في'} {ledger.name}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            أدخل بيانات القيد كما هي موجودة في الدفتر الورقي لضمان اكتمال السجل الإلكتروني.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-0 flex-1 min-h-0">
          <div className="overflow-y-auto px-1 flex-1">
            <div className="space-y-6 py-4 px-1 pb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {ledger?.fields?.map((field: LedgerField) => renderField(field))}
                {!ledger?.fields?.some((f: LedgerField) => f.key === 'notes') && (
                  <div className="space-y-1 w-full md:col-span-3">
                    <Label htmlFor="ledger-notes" className="text-sm font-medium text-slate-700">
                      ملاحظات
                    </Label>
                    <Textarea
                      id="ledger-notes"
                      value={formValues.notes ?? ''}
                      onChange={(event) =>
                        setFormValues((previous) => ({ ...previous, notes: event.target.value }))
                      }
                      placeholder="أضف ملاحظاتك هنا..."
                      disabled={isViewMode}
                      className="text-right w-full h-32"
                    />
                  </div>
                )}
              </div>

              {!isViewMode && (
                <ReminderSection
                  enableReminder={enableReminder}
                  onEnableChange={setEnableReminder}
                  remindAt={remindAt}
                  onDateChange={setRemindAt}
                  remindTime={remindTime}
                  onTimeChange={setRemindTime}
                  frequency={frequency}
                  onFrequencyChange={setFrequency}
                />
              )}
            </div>

            {durationInDays !== null && (
              <div className={`mt-4 p-4 border rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${durationInDays < 0
                ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800'
                : 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800'
                }`}>
                <div className={`${durationInDays < 0 ? 'bg-red-600' : 'bg-blue-600'} p-2 rounded-lg text-white`}>
                  <Info className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={`font-bold ${durationInDays < 0 ? 'text-red-900 dark:text-red-100' : 'text-blue-900 dark:text-blue-100'}`}>
                    {durationInDays < 0
                      ? 'خطأ: تاريخ النهاية قبل تاريخ البداية!'
                      : ledger?.id === 'absent-personnel-ledger'
                        ? `مدة الانقطاع المحسوبة: ${toArabicNumerals(durationInDays)} يوم`
                        : `مدة الإجازة المحسوبة: ${toArabicNumerals(durationInDays)} يوم`
                    }
                  </h4>
                  <p className={`text-sm ${durationInDays < 0 ? 'text-red-700 dark:text-red-300' : 'text-blue-700 dark:text-blue-300'}`}>
                    {durationInDays < 0
                      ? 'الرجاء تصحيح التواريخ لتتمكن من حفظ القيد.'
                      : 'سيتم عرض هذه القيمة في الجدول بشكل آلي.'
                    }
                  </p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="flex-row-reverse gap-3 border-t pt-4 mt-4 shrink-0">
            <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white gap-2 px-6">
              <Save className="w-4 h-4" />
              حفظ القيد
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="px-6">
              إلغاء
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog >
  );
}
