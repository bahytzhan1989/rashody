(() => {
      const STORAGE_KEY = 'rashody.expenses.v1';
      const LIMITS_STORAGE_KEY = 'rashody.budgets.v1';
      const categoryIcons = { Еда: '🍽️', Транспорт: '🚗', Дом: '🏠', Другое: '✦' };
      const form = document.querySelector('#expense-form');
      const amountInput = document.querySelector('#amount');
      const categoryInput = document.querySelector('#category');
      const dateInput = document.querySelector('#date');
      const errorMessage = document.querySelector('#form-error');
      const formTitle = document.querySelector('#form-title');
      const submitLabel = document.querySelector('#expense-submit-label');
      const cancelEditButton = document.querySelector('#cancel-edit');
      const entries = document.querySelector('#entries');
      const limitList = document.querySelector('#limit-list');
      const budgetTotal = document.querySelector('#budget-total');
      const monthlyReport = document.querySelector('#monthly-report');
      const reportCopyButton = document.querySelector('#report-copy');
      const reportCopyStatus = document.querySelector('#report-copy-status');
      const reportCopyText = document.querySelector('#report-copy-text');
      const numberFormat = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'KZT', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 });
      const pad = value => String(value).padStart(2, '0');
      const localDateValue = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
      const sumAmounts = items => items.reduce((sum, item) => sum + BigInt(item.amount), 0n);
      function isValidDateValue(value) {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const date = new Date(`${value}T00:00:00Z`);
        return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
      }
      dateInput.value = localDateValue();

      function loadExpenses() {
        try {
          const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
          if (!Array.isArray(data)) return [];
          return data.filter(item => item && Number.isSafeInteger(Number(item.amount)) && Number(item.amount) > 0 && categoryIcons[item.category] && isValidDateValue(item.date) && Number.isFinite(item.createdAt));
        } catch { return []; }
      }
      let expenses = loadExpenses();
      let editingExpenseId = null;
      let latestCreatedAt = expenses.reduce((latest, item) => Math.max(latest, item.createdAt), 0);
      let limits = loadLimits();
      let monthlyReportText = '';

      function loadLimits() {
        try {
          const data = JSON.parse(localStorage.getItem(LIMITS_STORAGE_KEY) || '{}');
          if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
          return Object.fromEntries(Object.entries(data).filter(([category, value]) =>
            categoryIcons[category] && Number.isSafeInteger(Number(value)) && Number(value) > 0
          ).map(([category, value]) => [category, Number(value)]));
        } catch { return {}; }
      }
      function persistLimits(nextLimits) {
        try {
          localStorage.setItem(LIMITS_STORAGE_KEY, JSON.stringify(nextLimits));
          return true;
        } catch { return false; }
      }
      function renderLimitForms() {
        limitList.replaceChildren();
        Object.entries(categoryIcons).forEach(([category, icon], index) => {
          const key = ['food', 'transport', 'home', 'other'][index];
          const form = document.createElement('form');
          form.className = 'grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(110px,140px)_auto] items-center gap-2 border-b border-outline-variant py-3 last:border-b-0 last:pb-0 max-[560px]:grid-cols-[minmax(0,1fr)_minmax(76px,100px)_auto]';
          form.noValidate = true;
          const label = document.createElement('label');
          label.className = 'm-0 flex min-w-0 flex-wrap items-center gap-2 text-body-small font-semibold text-on-surface max-[560px]:text-label';
          label.htmlFor = `limit-${key}`;
          label.textContent = `${icon} ${category}`;
          const valueWrap = document.createElement('div');
          valueWrap.className = 'relative';
          const input = document.createElement('input');
          input.className = 'min-h-[45px] w-full rounded-lg border border-outline bg-surface px-3 pr-10 text-body-small text-on-surface outline-none transition-colors placeholder:text-on-surface-variant focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-none';
          input.id = `limit-${key}`;
          input.name = 'limit';
          input.type = 'number';
          input.min = '1';
          input.step = '1';
          input.inputMode = 'numeric';
          input.placeholder = 'Сумма';
          input.required = true;
          input.setAttribute('aria-label', `Месячный лимит: ${category}`);
          input.setAttribute('aria-describedby', `limit-error-${key} limit-status-${key}`);
          if (limits[category] !== undefined) input.value = String(limits[category]);
          const currency = document.createElement('span');
          currency.className = 'pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-body-small text-on-surface-variant';
          currency.setAttribute('aria-hidden', 'true');
          currency.textContent = '₸';
          valueWrap.append(input, currency);
          const error = document.createElement('p');
          error.id = `limit-error-${key}`;
          error.className = 'col-span-full -mt-1 mb-0 text-label text-error';
          error.setAttribute('role', 'alert');
          error.hidden = true;
          const status = document.createElement('p');
          status.id = `limit-status-${key}`;
          status.className = 'col-span-full -mt-1 mb-0 text-label text-primary';
          status.setAttribute('role', 'status');
          status.textContent = 'Лимит сохранён';
          status.hidden = true;
          const button = document.createElement('button');
          button.className = 'min-h-11 cursor-pointer rounded-lg border border-outline-variant bg-surface-container-low px-3 text-label font-semibold text-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15';
          button.type = 'submit';
          button.textContent = 'Сохранить';
          const summary = document.createElement('div');
          summary.id = `limit-summary-${key}`;
          summary.className = 'col-span-full grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2 rounded-lg bg-surface-container-low p-2';
          form.append(label, valueWrap, button, error, status, summary);
          form.addEventListener('input', () => { error.hidden = true; status.hidden = true; });
    
      form.addEventListener('submit', event => {
            event.preventDefault();
            error.hidden = true;
            status.hidden = true;
            const amount = Number(input.value);
            if (input.value === '' || !Number.isSafeInteger(amount) || amount <= 0) {
              error.textContent = 'Введите целый лимит больше нуля.';
              error.hidden = false;
              input.focus();
              return;
            }
            const nextLimits = { ...limits, [category]: amount };
            if (!persistLimits(nextLimits)) {
              error.textContent = 'Не удалось сохранить лимит в браузере. Повторите попытку.';
              error.hidden = false;
              input.focus();
              return;
            }
            limits = nextLimits;
            status.hidden = false;
            renderLimitSummaries();
          });
          limitList.append(form);
        });
      }
      function renderLimitSummaries() {
        const currentMonth = localDateValue().slice(0, 7);
        Object.keys(categoryIcons).forEach((category, index) => {
          const key = ['food', 'transport', 'home', 'other'][index];
          const summary = document.querySelector(`#limit-summary-${key}`);
          if (!summary) return;
          const spent = sumAmounts(expenses.filter(item => item.category === category && item.date.startsWith(`${currentMonth}-`)));
          summary.replaceChildren();
          const limitStat = document.createElement('div');
          limitStat.className = 'flex min-w-0 flex-col gap-1 text-label text-on-surface-variant';
          const limitLabel = document.createElement('span');
          limitLabel.textContent = 'Лимит';
          const limitValue = document.createElement('strong');
          limitValue.textContent = limits[category] === undefined ? 'Не задан' : numberFormat.format(limits[category]);
          limitStat.append(limitLabel, limitValue);
          summary.append(limitStat);
          const spentStat = document.createElement('div');
          spentStat.className = 'flex min-w-0 flex-col gap-1 text-label text-on-surface-variant';
          const spentLabel = document.createElement('span');
          spentLabel.textContent = 'Потрачено';
          const spentValue = document.createElement('strong');
          spentValue.textContent = numberFormat.format(spent);
          spentStat.append(spentLabel, spentValue);
          summary.append(spentStat);
          if (limits[category] === undefined) return;
          const remainingStat = document.createElement('div');
          remainingStat.className = 'flex min-w-0 flex-col gap-1 text-label text-on-surface-variant';
          const remainingLabel = document.createElement('span');
          remainingLabel.textContent = 'Осталось';
          const remainingValue = document.createElement('strong');
          const remaining = BigInt(limits[category]) - spent;
          remainingValue.textContent = numberFormat.format(remaining);
          remainingValue.className = 'text-body-small font-semibold tabular-nums text-on-surface [overflow-wrap:anywhere]';
          if (remaining < 0) remainingValue.classList.add('text-error');
          remainingStat.append(remainingLabel, remainingValue);
          summary.append(remainingStat);
          if (remaining < 0) {
            const warning = document.createElement('p');
            warning.className = 'col-span-full m-0 text-label font-semibold text-error';
            warning.setAttribute('role', 'status');
            warning.textContent = `Превышение: ${numberFormat.format(remaining < 0n ? -remaining : remaining)}`;
            summary.append(warning);
          }
        });
        renderBudgetTotal(currentMonth);
      }
      // Показывает общий лимит, расходы и остаток за текущий месяц.
      function renderBudgetTotal(currentMonth) {
        const totalBudget = Object.values(limits).reduce((sum, amount) => sum + BigInt(amount), 0n);
        const totalSpent = sumAmounts(expenses.filter(item => item.date.startsWith(`${currentMonth}-`)));
        const totalRemaining = totalBudget - totalSpent;
        const totals = [
          ['Общий бюджет', totalBudget],
          ['Потрачено', totalSpent],
          ['Осталось', totalRemaining]
        ];
        budgetTotal.replaceChildren();
        totals.forEach(([labelText, amount]) => {
          const item = document.createElement('div');
          item.className = 'flex min-w-0 flex-col gap-1 text-label text-on-surface-variant';
          const label = document.createElement('span');
          label.textContent = labelText;
          const value = document.createElement('strong');
          value.className = 'min-w-0 text-body-small font-semibold tabular-nums text-on-surface [overflow-wrap:anywhere]';
          value.textContent = numberFormat.format(amount);
          if (labelText === 'Осталось' && totalRemaining < 0n) value.classList.add('text-error');
          item.append(label, value);
          budgetTotal.append(item);
        });
      }

      function persistExpenses() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
          return true;
        } catch {
          return false;
        }
      }
      function localDateFromISO(value) {
        const [year, month, day] = value.split('-').map(Number);
        return new Date(year, month - 1, day);
      }
      function formatDate(value) {
        return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(localDateFromISO(value));
      }
      function pluralRecords(value) {
        const n = value % 100;
        const last = n % 10;
        if (n >= 11 && n <= 19) return 'записей';
        if (last === 1) return 'запись';
        if (last >= 2 && last <= 4) return 'записи';
        return 'записей';
      }
      function renderEmpty() {
        const empty = document.createElement('div');
        empty.className = 'px-4 py-10 text-center';
        const iconContainer = document.createElement('div');
        iconContainer.className = 'mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-primary-container text-primary';
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('class', 'size-6');
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.setAttribute('fill', 'none');
        icon.setAttribute('aria-hidden', 'true');
        const iconPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        iconPath.setAttribute('d', 'M5 7.5h14M7 4.5h10M7 10.5v8A1.5 1.5 0 0 0 8.5 20h7a1.5 1.5 0 0 0 1.5-1.5v-8M10 13v4m4-4v4');
        iconPath.setAttribute('stroke', 'currentColor');
        iconPath.setAttribute('stroke-width', '1.7');
        iconPath.setAttribute('stroke-linecap', 'round');
        iconPath.setAttribute('stroke-linejoin', 'round');
        icon.append(iconPath);
        iconContainer.append(icon);
        const title = document.createElement('div');
        title.className = 'text-body-small font-semibold text-on-surface';
        title.textContent = 'Пока нет трат';
        const description = document.createElement('div');
        description.className = 'mt-1 text-label text-on-surface-variant';
        description.textContent = 'Добавьте первую запись — она появится здесь';
        empty.append(iconContainer, title, description);
        entries.append(empty);
      }
      function renderMonthlyReport(now) {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const monthEnd = localDateValue(now);
        const previousMonth = `${previousMonthStart.getFullYear()}-${pad(previousMonthStart.getMonth() + 1)}`;
        const currentExpenses = expenses.filter(item => item.date >= localDateValue(monthStart) && item.date <= monthEnd);
        const previousExpenses = expenses.filter(item => item.date.startsWith(`${previousMonth}-`));
        const currentTotal = sumAmounts(currentExpenses);
        const previousTotal = sumAmounts(previousExpenses);
        const categoryTotals = Object.fromEntries(Object.keys(categoryIcons).map(category => [category, 0n]));
        currentExpenses.forEach(item => { categoryTotals[item.category] += BigInt(item.amount); });
        const categoryOrder = Object.keys(categoryIcons);
        const topCategories = Object.entries(categoryTotals)
          .filter(([, total]) => total > 0)
          .sort((a, b) => (a[1] === b[1] ? 0 : a[1] > b[1] ? -1 : 1) || categoryOrder.indexOf(a[0]) - categoryOrder.indexOf(b[0]))
          .slice(0, 3);

        monthlyReport.querySelector('#report-month').textContent = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(now);
        monthlyReport.querySelector('#report-total').textContent = numberFormat.format(currentTotal);
        const categoryList = monthlyReport.querySelector('#report-categories');
        categoryList.replaceChildren();
        if (topCategories.length === 0) {
          const empty = document.createElement('li');
          empty.className = 'py-2 text-label text-on-surface-variant';
          empty.textContent = 'Пока нет трат за этот месяц';
          categoryList.append(empty);
        } else {
          topCategories.forEach(([category, total]) => {
            const row = document.createElement('li');
            row.className = 'flex min-h-[38px] min-w-0 items-center justify-between gap-3 text-body-small text-on-surface-variant';
            const name = document.createElement('span');
            name.textContent = `${categoryIcons[category]} ${category}`;
            const amount = document.createElement('strong');
            amount.className = 'min-w-0 text-right text-body-small font-semibold tabular-nums text-on-surface [overflow-wrap:anywhere]';
            amount.textContent = numberFormat.format(total);
            row.append(name, amount);
            categoryList.append(row);
          });
        }

        const difference = currentTotal - previousTotal;
        const comparison = monthlyReport.querySelector('#report-comparison');
        comparison.replaceChildren();
        const heading = document.createElement('h3');
        heading.className = 'm-0 mb-2 text-body-small font-semibold text-on-surface';
        heading.textContent = 'Сравнение с прошлым месяцем';
        const values = document.createElement('p');
        values.className = 'm-0 text-label leading-normal tabular-nums text-on-surface-variant [overflow-wrap:anywhere]';
        const previousMonthName = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(previousMonthStart);
        const currentMonthName = new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(now);
        values.textContent = `${previousMonthName}: ${numberFormat.format(previousTotal)} → ${currentMonthName}: ${numberFormat.format(currentTotal)}`;
        const change = document.createElement('p');
        change.className = 'mt-1 text-label font-semibold text-primary';
        change.textContent = difference === 0n
          ? 'Без изменений'
          : `Расходов ${difference > 0n ? 'больше' : 'меньше'} на ${numberFormat.format(difference > 0n ? difference : -difference)}`;
        comparison.append(heading, values, change);
        const reportLines = [
          `Отчёт за ${new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(now)}`,
          `Итого: ${numberFormat.format(currentTotal)}`,
          'Самые затратные категории:',
          ...(topCategories.length ? topCategories.map(([category, total]) => `${category}: ${numberFormat.format(total)}`) : ['Пока нет трат за этот месяц']),
          'Сравнение с прошлым месяцем:',
          `${previousMonthName}: ${numberFormat.format(previousTotal)} → ${currentMonthName}: ${numberFormat.format(currentTotal)}`,
          difference === 0n ? 'Без изменений' : `Расходов ${difference > 0n ? 'больше' : 'меньше'} на ${numberFormat.format(difference > 0n ? difference : -difference)}`
        ];
        monthlyReportText = reportLines.join('\n');
        reportCopyText.value = monthlyReportText;
        reportCopyStatus.textContent = '';
        reportCopyText.hidden = true;
      }
      reportCopyButton.addEventListener('click', async () => {
        reportCopyText.value = monthlyReportText;
        reportCopyStatus.textContent = '';
        try {
          if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(monthlyReportText);
          reportCopyStatus.textContent = 'Отчёт скопирован.';
          reportCopyText.hidden = true;
        } catch {
          reportCopyStatus.textContent = 'Не удалось скопировать автоматически. Выделите текст ниже и скопируйте его вручную.';
          reportCopyText.hidden = false;
          reportCopyText.focus();
          reportCopyText.select();
        }
      });
      function render() {
        const now = new Date();
        const yearMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
        document.querySelector('#month-name').textContent = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(now);
        const monthlyTotal = sumAmounts(expenses.filter(item => item.date.startsWith(`${yearMonth}-`)));
        document.querySelector('#month-total').textContent = numberFormat.format(monthlyTotal);
        renderMonthlyReport(now);
        renderLimitSummaries();

        const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
        document.querySelector('#entry-count').textContent = `${sorted.length} ${pluralRecords(sorted.length)}`;
        entries.replaceChildren();
        if (sorted.length === 0) {
          renderEmpty();
          return;
        }
        for (const item of sorted) {
          const row = document.createElement('article');
          row.className = 'grid min-h-[75px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-3 border-b border-outline-variant px-4 py-3 last:border-b-0 max-[560px]:grid-cols-[38px_minmax(0,1fr)_auto] max-[560px]:gap-2 max-[560px]:px-3';
          const icon = document.createElement('div');
          icon.className = 'grid size-10 place-items-center rounded-lg bg-primary-container text-title max-[560px]:size-9';
          icon.setAttribute('aria-hidden', 'true');
          icon.textContent = categoryIcons[item.category];
          const info = document.createElement('div');
          info.className = 'min-w-0';
          const comment = document.createElement('div');
          comment.className = 'text-body-small font-semibold text-on-surface [overflow-wrap:anywhere]';
          comment.textContent = item.comment || item.category;
          const details = document.createElement('div');
          details.className = 'mt-1 flex flex-wrap gap-x-2 gap-y-1 text-label text-on-surface-variant';
          const category = document.createElement('span');
          category.textContent = item.category;
          const date = document.createElement('span');
          date.textContent = formatDate(item.date);
          details.append(category, date);
          info.append(comment, details);
          const amount = document.createElement('div');
          amount.className = 'whitespace-nowrap text-body-small font-bold tabular-nums text-on-surface max-[560px]:text-label';
          amount.textContent = numberFormat.format(Number(item.amount));
          const side = document.createElement('div');
          side.className = 'flex flex-col items-end gap-1';
          const editButton = document.createElement('button');
          editButton.type = 'button';
          editButton.className = 'min-h-11 cursor-pointer whitespace-nowrap rounded-lg border border-outline-variant bg-surface-container-low px-3 text-label font-semibold text-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15';
          editButton.textContent = 'Изменить';
          editButton.setAttribute('aria-label', `Изменить трату: ${numberFormat.format(Number(item.amount))}, ${item.category}, ${formatDate(item.date)}`);
          editButton.addEventListener('click', () => {
            editingExpenseId = item.id;
            amountInput.value = String(item.amount);
            categoryInput.value = item.category;
            dateInput.value = item.date;
            document.querySelector('#comment').value = item.comment || '';
            formTitle.textContent = 'Изменить трату';
            submitLabel.textContent = 'Сохранить изменения';
            cancelEditButton.hidden = false;
            clearError();
            amountInput.focus();
            form.scrollIntoView({ behavior: 'smooth', block: 'center' });
          });
          side.append(amount, editButton);
          row.append(icon, info, side);
          entries.append(row);
        }
      }

      function showError(message, focusTarget) {
        errorMessage.textContent = message;
        errorMessage.hidden = false;
        focusTarget?.focus();
      }
      function clearError() {
        errorMessage.textContent = '';
        errorMessage.hidden = true;
      }
      function cancelEditing() {
        editingExpenseId = null;
        form.reset();
        dateInput.value = localDateValue();
        formTitle.textContent = 'Добавить трату';
        submitLabel.textContent = 'Добавить трату';
        cancelEditButton.hidden = true;
        clearError();
      }
      cancelEditButton.addEventListener('click', () => {
        cancelEditing();
        amountInput.focus();
      });
      for (const control of [amountInput, categoryInput, dateInput]) {
        control.addEventListener('input', clearError);
        control.addEventListener('change', clearError);
      }
      const TEMPLATES_STORAGE_KEY = 'rashody.templates.v1';
      const templateForm = document.querySelector('#template-form');
      const templateNameInput = document.querySelector('#template-name');
      const templateError = document.querySelector('#template-error');
      const templateList = document.querySelector('#template-list');
      const templateEmpty = document.querySelector('#template-empty');
      function loadTemplates() {
        try {
          const data = JSON.parse(localStorage.getItem(TEMPLATES_STORAGE_KEY) || '[]');
          if (!Array.isArray(data)) return [];
          return data.filter(item => item && typeof item.name === 'string' && item.name.trim() && Number.isSafeInteger(Number(item.amount)) && Number(item.amount) > 0 && categoryIcons[item.category] && typeof item.comment === 'string');
        } catch { return []; }
      }
      let templates = loadTemplates();
      function persistTemplates(nextTemplates) {
        try { localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(nextTemplates)); return true; }
        catch { return false; }
      }
      function renderTemplates() {
        templateList.replaceChildren();
        templateEmpty.hidden = templates.length > 0;
        templates.forEach((item, index) => {
          const row = document.createElement('div'); row.className = 'grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border border-outline-variant p-2';
          const select = document.createElement('button'); select.type = 'button'; select.className = 'min-h-11 min-w-0 cursor-pointer rounded-lg bg-transparent p-2 text-left text-on-surface hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15';
          const title = document.createElement('span'); title.className = 'block text-body-small font-semibold text-on-surface [overflow-wrap:anywhere]'; title.textContent = item.name;
          const details = document.createElement('span'); details.className = 'mt-1 block text-label text-on-surface-variant [overflow-wrap:anywhere]';
          details.textContent = `${numberFormat.format(Number(item.amount))} · ${item.category}${item.comment ? ` · ${item.comment}` : ''}`;
          select.append(title, details); select.setAttribute('aria-label', `Выбрать шаблон ${item.name}: ${numberFormat.format(Number(item.amount))}, ${item.category}`);
          select.addEventListener('click', () => { amountInput.value = String(item.amount); categoryInput.value = item.category; dateInput.value = localDateValue(); document.querySelector('#comment').value = item.comment; clearError(); amountInput.focus(); });
          const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'min-h-11 cursor-pointer whitespace-nowrap rounded-lg border border-error bg-surface px-3 text-label font-semibold text-error transition-colors hover:bg-error/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-error/15'; remove.textContent = 'Удалить'; remove.setAttribute('aria-label', `Удалить шаблон ${item.name}`);
          remove.addEventListener('click', () => {
            const nextTemplates = templates.filter((_, itemIndex) => itemIndex !== index);
            if (!persistTemplates(nextTemplates)) { templateError.textContent = 'Не удалось удалить шаблон. Попробуйте ещё раз.'; templateError.hidden = false; return; }
            templates = nextTemplates; templateError.hidden = true; renderTemplates();
          });
          row.append(select, remove); templateList.append(row);
        });
      }
      templateForm.addEventListener('input', () => { templateError.hidden = true; });
      templateForm.addEventListener('submit', event => {
        event.preventDefault(); templateError.hidden = true; templateError.textContent = '';
        const amount = Number(amountInput.value); const name = templateNameInput.value.trim();
        if (amountInput.value === '' || !Number.isSafeInteger(amount) || amount <= 0) templateError.textContent = 'Введите целую сумму больше нуля.';
        else if (!categoryIcons[categoryInput.value]) templateError.textContent = 'Выберите категорию в форме выше.';
        else if (!name) templateError.textContent = 'Введите название шаблона.';
        else {
          const nextTemplates = [...templates, { name, amount, category: categoryInput.value, comment: document.querySelector('#comment').value.trim() }];
          if (!persistTemplates(nextTemplates)) templateError.textContent = 'Не удалось сохранить шаблон в браузере. Попробуйте ещё раз.';
          else { templates = nextTemplates; templateNameInput.value = ''; renderTemplates(); }
        }
        if (templateError.textContent) templateError.hidden = false;
      });

      form.addEventListener('submit', event => {
        event.preventDefault();
        clearError();
        if (amountInput.value === '' || !Number.isSafeInteger(Number(amountInput.value)) || Number(amountInput.value) <= 0) {
          showError('Введите целую сумму в тенге больше нуля.', amountInput);
          return;
        }
        if (!categoryIcons[categoryInput.value]) {
          showError('Выберите категорию траты.', categoryInput);
          return;
        }
        if (!dateInput.value || Number.isNaN(localDateFromISO(dateInput.value).getTime()) || localDateValue(localDateFromISO(dateInput.value)) !== dateInput.value) {
          showError('Укажите корректную дату.', dateInput);
          return;
        }
        const formData = new FormData(form);
        const updatedFields = {
          amount: Number(formData.get('amount')),
          category: String(formData.get('category')),
          date: String(formData.get('date')),
          comment: String(formData.get('comment') || '').trim()
        };
        if (editingExpenseId) {
          const index = expenses.findIndex(item => item.id === editingExpenseId);
          if (index < 0) {
            cancelEditing();
            render();
            return;
          }
          const previousExpenses = expenses;
          expenses = expenses.map(item => item.id === editingExpenseId ? { ...item, ...updatedFields } : item);
          if (!persistExpenses()) {
            expenses = previousExpenses;
            showError('Не удалось сохранить изменения в браузере. Проверьте доступное место и повторите попытку.', amountInput);
            return;
          }
          cancelEditing();
          render();
          amountInput.focus();
          return;
        }
        latestCreatedAt = Math.max(Date.now(), latestCreatedAt + 1);
        const expense = {
          id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
          ...updatedFields,
          createdAt: latestCreatedAt
        };
        expenses.push(expense);
        if (!persistExpenses()) {
          expenses.pop();
          showError('Не удалось сохранить трату в браузере. Проверьте доступное место и повторите попытку.', amountInput);
          return;
        }
        form.reset();
        dateInput.value = localDateValue();
        render();
        amountInput.focus();
      });

      let midnightRefreshTimer;
      function scheduleMidnightRefresh() {
        clearTimeout(midnightRefreshTimer);
        const now = new Date();
        const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        midnightRefreshTimer = setTimeout(() => {
          render();
          scheduleMidnightRefresh();
        }, nextMidnight.getTime() - now.getTime() + 50);
      }
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        render();
        scheduleMidnightRefresh();
      });

      const feedbackForm = document.querySelector('#feedback-form');
      const feedbackStatus = document.querySelector('#feedback-status');
      const feedbackName = document.querySelector('#feedback-name');
      const feedbackNameError = document.querySelector('#feedback-name-error');
      const feedbackEmail = document.querySelector('#feedback-email');
      const feedbackEmailError = document.querySelector('#feedback-email-error');
      const feedbackPhone = document.querySelector('#feedback-phone');
      const feedbackPhoneError = document.querySelector('#feedback-phone-error');
      const feedbackMessage = document.querySelector('#feedback-message');
      const feedbackMessageError = document.querySelector('#feedback-message-error');
      // Проверяет имя и фамилию по длине, буквам, дефису и одному пробелу.
      function getFeedbackNameError(value) {
        const name = value.trim();
        if (!name) return 'Введите имя и фамилию.';
        if (name.length > 100) return 'Имя и фамилия должны быть не длиннее 100 символов.';
        if (/[^A-Za-zА-Яа-яЁё -]/.test(name)) return 'Имя и фамилия могут содержать только буквы, пробел и дефис.';
        if (!name.includes(' ')) return 'Введите имя и фамилию через пробел.';
        const nameParts = name.split(' ');
        if (nameParts.length !== 2 || nameParts.some(part => !part)) return 'Введите имя и фамилию через один пробел.';
        const namePartPattern = /^[A-Za-zА-Яа-яЁё]+(?:-[A-Za-zА-Яа-яЁё]+)*$/;
        if (!nameParts.every(part => namePartPattern.test(part))) return 'Имя и фамилия могут содержать только буквы, пробел и дефис.';
        return '';
      }
      // Проверяет длину, части и домен адреса электронной почты.
      function getFeedbackEmailError(value) {
        const email = value.trim();
        if (!email) return 'Введите e-mail.';
        if (email.length > 254) return 'E-mail должен быть не длиннее 254 символов.';
        if (/\s/.test(email)) return 'Уберите пробелы из e-mail.';
        const atIndex = email.indexOf('@');
        if (atIndex < 0) return 'Введите e-mail с символом @.';
        if (atIndex !== email.lastIndexOf('@')) return 'Проверьте адрес e-mail.';
        const localPart = email.slice(0, atIndex);
        const domain = email.slice(atIndex + 1);
        if (!localPart || !domain) return 'Проверьте адрес e-mail.';
        if (!domain.includes('.')) return 'Укажите домен с точкой, например example.com.';
        const localPartPattern = /^[\p{L}\p{N}.!#$%&'*+/=?^_`{|}~-]+$/u;
        if (localPart.length > 64 || !localPartPattern.test(localPart) || localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
          return 'Проверьте адрес e-mail.';
        }
        const domainParts = domain.split('.');
        const domainPartPattern = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?$/u;
        if (domainParts.some(part => part.length > 63 || !domainPartPattern.test(part))) return 'Проверьте адрес e-mail.';
        const topLevelDomain = domainParts[domainParts.length - 1];
        if (topLevelDomain.length < 2 || !/^\p{L}+$/u.test(topLevelDomain)) return 'Проверьте адрес e-mail.';
        return '';
      }
      // Показывает или очищает текст ошибки поля.
      function setFeedbackError(errorElement, message) {
        errorElement.textContent = message;
        errorElement.hidden = !message;
      }
      // Форматирует введённые цифры номера телефона.
      function formatFeedbackPhone(digits) {
        if (!digits) return '';
        const countryCode = digits.slice(0, 1);
        const localNumber = digits.slice(1, 11);
        let formatted = `+${countryCode}`;
        if (localNumber.length > 0) formatted += ` (${localNumber.slice(0, 3)}`;
        if (localNumber.length > 3) formatted += `) ${localNumber.slice(3, 6)}`;
        if (localNumber.length > 6) formatted += ` ${localNumber.slice(6, 8)}`;
        if (localNumber.length > 8) formatted += ` ${localNumber.slice(8, 10)}`;
        return formatted;
      }
      // Находит позицию курсора после заданного количества цифр.
      function findPhoneCaretPosition(value, digitCount) {
        if (digitCount === 0) return 0;
        let foundDigits = 0;
        for (let index = 0; index < value.length; index += 1) {
          if (/\d/.test(value[index])) foundDigits += 1;
          if (foundDigits === digitCount) return index + 1;
        }
        return value.length;
      }
      // Возвращает подсказку, если номер телефона заполнен неверно.
      function getFeedbackPhoneError(value) {
        const trimmedPhone = value.trim();
        if (!trimmedPhone) return 'Введите номер телефона.';
        if (/[^0-9+()\s-]/.test(trimmedPhone)) return 'Введите номер цифрами: код 7 и ещё 10 цифр.';
        const digits = trimmedPhone.replace(/\D/g, '');
        if (!digits.startsWith('7')) return 'Номер должен начинаться с 7.';
        if (digits.length !== 11) return 'Введите 11 цифр: код 7 и ещё 10 цифр.';
        return '';
      }
      // Проверяет и форматирует номер, сохраняя ошибку до исправления поля.
      function updateFeedbackPhone() {
        const enteredPhone = feedbackPhone.value;
        const selectionStart = feedbackPhone.selectionStart ?? enteredPhone.length;
        const digitsBeforeCaret = enteredPhone.slice(0, selectionStart).replace(/\D/g, '').length;
        const enteredDigits = enteredPhone.replace(/\D/g, '');
        const hasInvalidCharacters = /[^0-9+()\s-]/.test(enteredPhone);
        const hasTooManyDigits = enteredDigits.length > 11;
        const previousError = !feedbackPhoneError.hidden;
        if (hasInvalidCharacters || hasTooManyDigits) {
          feedbackPhoneError.textContent = getFeedbackPhoneError(enteredPhone) || 'Введите 11 цифр: код 7 и ещё 10 цифр.';
          feedbackPhoneError.hidden = false;
          return;
        }
        feedbackPhone.value = formatFeedbackPhone(enteredDigits);
        const caretPosition = findPhoneCaretPosition(feedbackPhone.value, digitsBeforeCaret);
        feedbackPhone.setSelectionRange(caretPosition, caretPosition);
        const phoneError = getFeedbackPhoneError(feedbackPhone.value);
        if (phoneError && (previousError || enteredDigits.length === 11)) {
          feedbackPhoneError.textContent = phoneError;
          feedbackPhoneError.hidden = false;
        } else if (!phoneError) {
          feedbackPhoneError.textContent = '';
          feedbackPhoneError.hidden = true;
        }
      }
      feedbackPhone.addEventListener('input', updateFeedbackPhone);
      feedbackName.addEventListener('input', () => {
        if (!feedbackNameError.hidden) setFeedbackError(feedbackNameError, getFeedbackNameError(feedbackName.value));
      });
      feedbackEmail.addEventListener('input', () => {
        if (!feedbackEmailError.hidden) setFeedbackError(feedbackEmailError, getFeedbackEmailError(feedbackEmail.value));
      });
      feedbackMessage.addEventListener('input', () => {
        const message = feedbackMessage.value.trim();
        if (message && feedbackMessage.value.length <= 300) {
          feedbackMessageError.textContent = '';
          feedbackMessageError.hidden = true;
        }
      });
      feedbackForm.addEventListener('submit', event => {
        event.preventDefault();
        feedbackStatus.hidden = true;
        const nameError = getFeedbackNameError(feedbackName.value);
        const emailError = getFeedbackEmailError(feedbackEmail.value);
        const message = feedbackMessage.value.trim();
        const phoneError = getFeedbackPhoneError(feedbackPhone.value);
        const messageError = !message
          ? 'Введите сообщение.'
          : feedbackMessage.value.length > 300
            ? 'Сообщение должно быть не длиннее 300 символов.'
            : '';
        setFeedbackError(feedbackNameError, nameError);
        setFeedbackError(feedbackEmailError, emailError);
        setFeedbackError(feedbackPhoneError, phoneError);
        setFeedbackError(feedbackMessageError, messageError);
        if (nameError) {
          feedbackName.focus();
        } else if (emailError) {
          feedbackEmail.focus();
        } else if (phoneError) {
          feedbackPhone.focus();
        } else if (messageError) {
          feedbackMessage.focus();
        } else {
          feedbackForm.reset();
          feedbackStatus.hidden = false;
        }
      });

      renderLimitForms();
      renderTemplates();
      render();
      scheduleMidnightRefresh();
    })();
