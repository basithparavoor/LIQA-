(function (global) {
  const LEGACY_FIELDS = new Set([
    'place', 'district', 'state', 'pin', 'department', 'institution',
    'designation', 'food_preference', 'with_family', 'family_total',
    'male_members', 'female_members', 'adult_members', 'child_members',
    'arrival_date', 'arrival_time', 'departure_date', 'departure_time'
  ]);

  const NUMBER_LEGACY_FIELDS = new Set([
    'family_total', 'male_members', 'female_members', 'adult_members', 'child_members'
  ]);

  const DEFAULT_FORM_CONFIG = {
    version: 2,
    branding: {
      brandmark: 'T',
      eyebrow: 'THAIBA GARDEN GROUP OF INSTITUTIONS',
      title: 'Visit & Accommodation Registration',
      subtitle: 'Please complete the details below accurately.',
      submitText: 'SUBMIT REGISTRATION',
      successMessage: 'Registration submitted successfully. Thank you.',
      privacyText: 'Your information will be stored securely for administrative coordination.',
      footerText: 'THAIBA GARDEN GROUP OF INSTITUTIONS • REGISTRATION PORTAL'
    },
    sections: [
      {
        id: 'sec_location',
        title: 'Location details',
        description: '',
        condition: null,
        fields: [
          {
            id: 'place',
            type: 'text',
            label: 'Place',
            placeholder: 'Enter place / locality',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'district',
            type: 'text',
            label: 'District',
            placeholder: 'Enter district',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'state',
            type: 'select',
            label: 'State',
            placeholder: 'Select state',
            hint: '',
            required: true,
            width: 'half',
            options: [
              'KERALA', 'TAMIL NADU', 'KARNATAKA', 'ANDHRA PRADESH', 'TELANGANA',
              'GOA', 'MAHARASHTRA', 'GUJARAT', 'RAJASTHAN', 'MADHYA PRADESH',
              'UTTAR PRADESH', 'BIHAR', 'JHARKHAND', 'WEST BENGAL', 'ODISHA',
              'ASSAM', 'DELHI', 'PUNJAB', 'HARYANA', 'HIMACHAL PRADESH',
              'UTTARAKHAND', 'CHHATTISGARH', 'OTHER'
            ],
            condition: null
          },
          {
            id: 'pin',
            type: 'text',
            label: 'PIN code',
            placeholder: '6-digit PIN',
            hint: '',
            required: false,
            width: 'half',
            inputMode: 'numeric',
            pattern: '[0-9]{6}',
            maxLength: 6,
            options: [],
            condition: null
          }
        ]
      },
      {
        id: 'sec_institution',
        title: 'Institutional details',
        description: '',
        condition: null,
        fields: [
          {
            id: 'department',
            type: 'select',
            label: 'Department',
            placeholder: 'Select department',
            hint: '',
            required: true,
            width: 'half',
            options: [
              'DIRECTORATE',
              'COLLEGE OF INTEGRATED STUDIES',
              'MODEL ACADEMY',
              'MORAL ACADEMY',
              'GROUP OF SCHOOLS',
              'QURANIC SCHOOLS',
              'COHI'
            ],
            condition: null
          },
          {
            id: 'institution',
            type: 'text',
            label: 'Institution',
            placeholder: 'Institution name',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'designation',
            type: 'text',
            label: 'Designation',
            placeholder: 'Your designation',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'food_preference',
            type: 'radio',
            label: 'Food preference',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: ['VEG', 'NON-VEG'],
            condition: null
          }
        ]
      },
      {
        id: 'sec_family',
        title: 'Family information',
        description: '',
        condition: null,
        fields: [
          {
            id: 'with_family',
            type: 'radio',
            label: 'Travelling with family?',
            placeholder: '',
            hint: '',
            required: true,
            width: 'full',
            defaultValue: 'NO',
            options: ['NO', 'YES'],
            condition: null
          },
          {
            id: 'family_total',
            type: 'number',
            label: 'Total members',
            placeholder: 'Total accompanying members',
            hint: 'Include all family members travelling with you.',
            required: true,
            width: 'half',
            min: 1,
            defaultValue: '1',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'with_family', operator: 'equals', value: 'YES' }]
            }
          },
          {
            id: 'male_members',
            type: 'number',
            label: 'Male',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'with_family', operator: 'equals', value: 'YES' }]
            }
          },
          {
            id: 'female_members',
            type: 'number',
            label: 'Female',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'with_family', operator: 'equals', value: 'YES' }]
            }
          },
          {
            id: 'adult_members',
            type: 'number',
            label: 'Adults',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'with_family', operator: 'equals', value: 'YES' }]
            }
          },
          {
            id: 'child_members',
            type: 'number',
            label: 'Children',
            placeholder: '0',
            hint: '',
            required: true,
            width: 'half',
            min: 0,
            defaultValue: '0',
            options: [],
            condition: {
              mode: 'all',
              rules: [{ fieldId: 'with_family', operator: 'equals', value: 'YES' }]
            }
          }
        ]
      },
      {
        id: 'sec_travel',
        title: 'Travel schedule',
        description: '',
        condition: null,
        fields: [
          {
            id: 'arrival_date',
            type: 'date',
            label: 'Arrival date',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'arrival_time',
            type: 'time',
            label: 'Arrival time',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          },
          {
            id: 'departure_date',
            type: 'date',
            label: 'Departure date',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            minFromField: 'arrival_date',
            options: [],
            condition: null
          },
          {
            id: 'departure_time',
            type: 'time',
            label: 'Departure time',
            placeholder: '',
            hint: '',
            required: true,
            width: 'half',
            options: [],
            condition: null
          }
        ]
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix) {
    return (prefix || 'item') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function normalizeCondition(cond) {
    if (!cond || !Array.isArray(cond.rules) || cond.rules.length === 0) return null;
    const rules = cond.rules
      .filter(function (r) { return r && r.fieldId; })
      .map(function (r) {
        return {
          fieldId: String(r.fieldId),
          operator: r.operator || 'equals',
          value: r.value == null ? '' : String(r.value)
        };
      });
    if (!rules.length) return null;
    return {
      mode: cond.mode === 'any' ? 'any' : 'all',
      rules: rules
    };
  }

  function normalizeField(field, fallbackIdx) {
    const f = field && typeof field === 'object' ? field : {};
    const type = f.type || 'text';
    const options = Array.isArray(f.options)
      ? f.options.map(function (o) { return String(o).trim(); }).filter(Boolean)
      : [];
    return {
      id: String(f.id || uid('q_' + (fallbackIdx || 0))),
      type: type,
      label: String(f.label || 'Untitled question'),
      placeholder: f.placeholder == null ? '' : String(f.placeholder),
      hint: f.hint == null ? '' : String(f.hint),
      required: Boolean(f.required),
      width: f.width === 'full' ? 'full' : 'half',
      defaultValue: f.defaultValue == null ? '' : String(f.defaultValue),
      min: f.min !== undefined && f.min !== '' && f.min !== null ? Number(f.min) : undefined,
      max: f.max !== undefined && f.max !== '' && f.max !== null ? Number(f.max) : undefined,
      maxLength: f.maxLength !== undefined && f.maxLength !== '' && f.maxLength !== null ? Number(f.maxLength) : undefined,
      pattern: f.pattern || '',
      inputMode: f.inputMode || '',
      minFromField: f.minFromField || '',
      options: options,
      condition: normalizeCondition(f.condition)
    };
  }

  function normalizeConfig(raw) {
    const base = clone(DEFAULT_FORM_CONFIG);
    if (!raw || typeof raw !== 'object') return base;
    const b = raw.branding && typeof raw.branding === 'object' ? raw.branding : {};
    const branding = {
      brandmark: String(b.brandmark != null ? b.brandmark : base.branding.brandmark).slice(0, 3) || 'T',
      eyebrow: String(b.eyebrow != null ? b.eyebrow : base.branding.eyebrow),
      title: String(b.title != null ? b.title : base.branding.title),
      subtitle: String(b.subtitle != null ? b.subtitle : base.branding.subtitle),
      submitText: String(b.submitText != null ? b.submitText : base.branding.submitText) || 'SUBMIT REGISTRATION',
      successMessage: String(b.successMessage != null ? b.successMessage : base.branding.successMessage),
      privacyText: String(b.privacyText != null ? b.privacyText : base.branding.privacyText),
      footerText: String(b.footerText != null ? b.footerText : base.branding.footerText)
    };

    const sections = Array.isArray(raw.sections) && raw.sections.length
      ? raw.sections.map(function (sec, sIdx) {
          const s = sec && typeof sec === 'object' ? sec : {};
          return {
            id: String(s.id || uid('sec_' + sIdx)),
            title: String(s.title || 'Untitled section'),
            description: s.description == null ? '' : String(s.description),
            condition: normalizeCondition(s.condition),
            fields: Array.isArray(s.fields)
              ? s.fields.map(function (fld, fIdx) { return normalizeField(fld, fIdx); })
              : []
          };
        })
      : base.sections;

    return {
      version: 2,
      branding: branding,
      sections: sections
    };
  }

  function hasNonEmptyValue(val) {
    if (Array.isArray(val)) return val.length > 0;
    return val !== undefined && val !== null && String(val).trim() !== '';
  }

  function matchRule(rule, values, visibleFieldIds) {
    if (!rule || !rule.fieldId) return true;
    if (visibleFieldIds && !visibleFieldIds.has(rule.fieldId)) return false;

    const rawVal = values ? values[rule.fieldId] : undefined;
    const op = rule.operator || 'equals';
    const target = rule.value == null ? '' : String(rule.value);

    if (op === 'is_empty') return !hasNonEmptyValue(rawVal);
    if (op === 'is_not_empty') return hasNonEmptyValue(rawVal);

    if (Array.isArray(rawVal)) {
      const normalized = rawVal.map(function (x) { return String(x); });
      if (op === 'equals') return normalized.includes(target);
      if (op === 'not_equals') return normalized.length > 0 && !normalized.includes(target);
      if (op === 'contains') {
        const t = target.toLowerCase();
        return normalized.some(function (x) { return x.toLowerCase().includes(t); });
      }
      return false;
    }

    const strVal = rawVal == null ? '' : String(rawVal);
    if (op === 'equals') return strVal === target;
    if (op === 'not_equals') return strVal !== '' && strVal !== target;
    if (op === 'contains') return strVal.toLowerCase().includes(target.toLowerCase());
    return false;
  }

  function evaluateCondition(condition, values, visibleFieldIds) {
    if (!condition || !Array.isArray(condition.rules) || !condition.rules.length) {
      return true;
    }
    const mode = condition.mode === 'any' ? 'any' : 'all';
    if (mode === 'any') {
      return condition.rules.some(function (r) { return matchRule(r, values, visibleFieldIds); });
    }
    return condition.rules.every(function (r) { return matchRule(r, values, visibleFieldIds); });
  }

  function computeVisibility(config, values) {
    const visibleSectionIds = new Set();
    const visibleFieldIds = new Set();

    // Multi-pass fixed-point evaluation so chained option-based questions resolve in any order
    for (let pass = 0; pass < 8; pass++) {
      let changed = false;
      const nextSections = new Set();
      const nextFields = new Set();

      (config.sections || []).forEach(function (sec) {
        const secVisible = evaluateCondition(sec.condition, values, visibleFieldIds);
        if (secVisible) {
          nextSections.add(sec.id);
          (sec.fields || []).forEach(function (fld) {
            if (evaluateCondition(fld.condition, values, visibleFieldIds)) {
              nextFields.add(fld.id);
            }
          });
        }
      });

      if (nextSections.size !== visibleSectionIds.size || nextFields.size !== visibleFieldIds.size) {
        changed = true;
      } else {
        for (const id of nextSections) if (!visibleSectionIds.has(id)) changed = true;
        for (const id of nextFields) if (!visibleFieldIds.has(id)) changed = true;
      }

      visibleSectionIds.clear();
      nextSections.forEach(function (id) { visibleSectionIds.add(id); });
      visibleFieldIds.clear();
      nextFields.forEach(function (id) { visibleFieldIds.add(id); });

      if (!changed) break;
    }

    return { visibleSectionIds: visibleSectionIds, visibleFieldIds: visibleFieldIds };
  }

  function flattenFields(config) {
    const list = [];
    (config.sections || []).forEach(function (sec) {
      (sec.fields || []).forEach(function (fld) {
        list.push({ section: sec, field: fld });
      });
    });
    return list;
  }

  function formatAnswer(val) {
    if (Array.isArray(val)) return val.join(', ');
    if (val === undefined || val === null) return '';
    return String(val);
  }

  async function fetchLiveFormConfig(client) {
    if (!client) return clone(DEFAULT_FORM_CONFIG);
    try {
      const res = await client
        .from('form_configs')
        .select('config, updated_at')
        .eq('id', 'default')
        .maybeSingle();
      if (res.error || !res.data || !res.data.config) {
        return clone(DEFAULT_FORM_CONFIG);
      }
      return normalizeConfig(res.data.config);
    } catch (_err) {
      return clone(DEFAULT_FORM_CONFIG);
    }
  }

  global.ThaibaForm = {
    DEFAULT_FORM_CONFIG: DEFAULT_FORM_CONFIG,
    LEGACY_FIELDS: LEGACY_FIELDS,
    NUMBER_LEGACY_FIELDS: NUMBER_LEGACY_FIELDS,
    clone: clone,
    uid: uid,
    normalizeConfig: normalizeConfig,
    evaluateCondition: evaluateCondition,
    computeVisibility: computeVisibility,
    flattenFields: flattenFields,
    formatAnswer: formatAnswer,
    fetchLiveFormConfig: fetchLiveFormConfig
  };
})(window);
