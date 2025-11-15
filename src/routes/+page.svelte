<script lang="ts">
  import type { Receipt } from "../types/receipt";
  import type { Category } from "../types/category";
  import { onMount } from "svelte";

  const classInputForm = "border rounded-sm border-gray-700 p-1 w-40 h-8";
  const classReceiptsTable = "grid grid-cols-1 p-2";
  const RECEIPT_COLUMNS = [
    "Merchant",
    "Amount",
    "Date",
    "Category",
    "File",
    "",
  ];
  const allowedFileTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "application/pdf",
  ];
  const getBgColor = (index: number) =>
    index % 2 === 0 ? "bg-blue-100" : "bg-gray-100";

  let receipts: Receipt[] = [];
  let filteredReceipts: Receipt[] = [];
  let categories: Category[] = [];
  let merchant: string = "";
  let amount: string = "";
  let date: string = "";
  let category: string = "";
  let selectedCategoryFilter: string = "all";
  let fileInput: HTMLInputElement;
  let file: File | null;

  function formatDate(input: string | Date): string {
    const date = input instanceof Date ? input : new Date(input);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  }

  function handleFileChange(event: Event) {
    const input = event.currentTarget as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const selectedFile = input.files[0];

      if (!allowedFileTypes.includes(selectedFile.type)) {
        alert("Only image and PDF files are allowed.");
        input.value = "";
        file = null;
        return;
      }

      file = selectedFile;
    } else {
      file = null;
    }
  }

  async function addReceipt() {
    try {
      const formData = new FormData();
      formData.append("merchant", merchant);
      formData.append("amount", String(amount));
      formData.append("date", date);
      formData.append("categoryId", String(category));
      if (file) formData.append("file", file);

      const res = await fetch("/api/receipts", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Failed to add receipt");

      const result = await res.json();
      receipts = [...receipts, result.data];

      merchant = amount = date = category = "";
      file = null;
      fileInput.value = "";
    } catch (error) {
      console.error(error);
      alert("Impossible to add a new receipt.");
    }
  }

  async function deleteReceipt(id: number) {
    const res = await fetch(`/api/receipts/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      receipts = receipts.filter((r) => r.id !== id);
    } else {
      console.error("Failed to delete receipt.");
    }
  }

  $: filteredReceipts =
    selectedCategoryFilter === "all"
      ? receipts
      : receipts.filter((r) => r.categoryId === Number(selectedCategoryFilter));

  onMount(async () => {
    const catRes = await fetch("/api/categories");
    const recRes = await fetch("/api/receipts");
    categories = await catRes.json();
    filteredReceipts = receipts = await recRes.json();
  });
</script>

<h1 class="font-bold justify-between text-2xl">Receipt Tracker</h1>

<form
  class="p-3 border bg-blue-50 rounded-sm grid grid-cols-3"
  method="post"
  enctype="multipart/form-data"
  on:submit|preventDefault={addReceipt}
>
  <div class="grid gap-2">
    <input
      class={classInputForm}
      placeholder="Merchant"
      required
      bind:value={merchant}
    />
    <input
      class={classInputForm}
      placeholder="Amount"
      accept="image/*,application/pdf"
      type="number"
      step="0.01"
      required
      bind:value={amount}
    />
  </div>
  <div class="grid gap-2">
    <input
      class={classInputForm}
      type="date"
      required
      max={new Date().toISOString().split("T")[0]}
      bind:value={date}
    />
    <select class={classInputForm} required bind:value={category}>
      <option value="">Select category</option>
      {#each categories as cat}
        <option value={cat.id}>{cat.name}</option>
      {/each}
    </select>
  </div>
  <div class="grid gap-2">
    <input
      class="border rounded-sm border-gray-700 p-1 h-10 w-60 s:w-44"
      type="file"
      name="receiptFile"
      required
      bind:this={fileInput}
      on:change={handleFileChange}
    />
    <button
      class="border rounded-sm border-gray-700 bg-blue-500 hover:bg-blue-700 p-1 w-40"
      type="submit">Add Receipt</button
    >
  </div>
</form>
<h1 class="font-bold text-xl mt-10">All your receipts</h1>

{#if receipts.length <= 0}
  <h1 class="font-bold text-xl text-center">No receipt saved yet.</h1>
{:else}
  <div class="align-middle">
    Filter per category :
    <select
      class="border rounded-sm border-gray-700 p-1 w-44 h-8"
      bind:value={selectedCategoryFilter}
    >
      <option value="all">Toutes les catégories</option>

      {#each categories as c}
        <option value={c.id}>{c.name}</option>
      {/each}
    </select>
  </div>

  <div class="grid grid-col-1 gap-3">
    <div class="grid grid-cols-6">
      {#each Object.values(RECEIPT_COLUMNS) as col}
        <div class="grid grid-rows-1 font-light p-2">{col}</div>
      {/each}
    </div>
    <div class="grid grid-cols-6 border rounded-md">
      {#each filteredReceipts as r, index}
        <div
          class="{index % 2 === 0
            ? 'bg-blue-100'
            : 'bg-gray-100'} {classReceiptsTable}"
        >
          {r.merchant}
        </div>
        <div class="{getBgColor(index)} {classReceiptsTable}">
          {r.amount}
        </div>
        <div class="{getBgColor(index)} {classReceiptsTable}">
          {formatDate(r.date)}
        </div>
        <div class="{getBgColor(index)} {classReceiptsTable}">
          {r.category.name}
        </div>
        <div class="{getBgColor(index)} {classReceiptsTable}">
          <a class="hover:font-semibold" href={r.filePath} target="_blank"
            >View</a
          >
        </div>
        <button
          class="{getBgColor(
            index
          )} {classReceiptsTable} font-bold hover:text-red-600"
          on:click={() => deleteReceipt(r.id)}>Delete</button
        >
      {/each}
    </div>
  </div>
{/if}
