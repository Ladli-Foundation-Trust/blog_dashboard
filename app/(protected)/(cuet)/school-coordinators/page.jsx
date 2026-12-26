'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import axios from '@/lib/axiosInstance';
import { getSchoolCoordinatorUrl } from '@/lib/schoolCoordinatorApi';
import {
  Copy,
  ExternalLink,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getReferralLink = (referralCode) =>
  referralCode
    ? `https://www.ladlifoundation.org/initiatives/cuet?referralCode=${referralCode}`
    : '';

const emptyForm = { fullName: '', schoolName: '', email: '', phoneNumber: '' };

const Page = () => {
  const [coordinators, setCoordinators] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const getCoordinators = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get(
        getSchoolCoordinatorUrl('/get-all-school-coordinators'),
        { params: { search: search || undefined } },
      );

      setCoordinators(res.data.data.coordinators || []);
    } catch (err) {
      console.log(err);
      toast.error('Unable to load school coordinators');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      getCoordinators();
    }, 350);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsFormOpen(true);
  };

  const openEditForm = (coordinator) => {
    setEditingId(coordinator._id);
    setForm({
      fullName: coordinator.fullName || '',
      schoolName: coordinator.schoolName || '',
      email: coordinator.email || '',
      phoneNumber: coordinator.phoneNumber || '',
    });
    setIsFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.fullName.trim()) {
      toast.error('Coordinator name is required');
      return;
    }

    try {
      setIsSaving(true);

      if (editingId) {
        const res = await axios.patch(
          getSchoolCoordinatorUrl(`/update-school-coordinator/${editingId}`),
          form,
        );
        const updated = res.data.data.coordinator;
        setCoordinators((prev) =>
          prev.map((item) => (item._id === editingId ? updated : item)),
        );
        toast.success('Coordinator updated');
      } else {
        const res = await axios.post(
          getSchoolCoordinatorUrl('/create-school-coordinator'),
          form,
        );
        setCoordinators((prev) => [res.data.data.schoolCoordinator, ...prev]);
        toast.success('Coordinator added');
      }

      setIsFormOpen(false);
    } catch (err) {
      console.log(err);
      toast.error(
        err.response?.data?.message || 'Unable to save coordinator',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (coordinator) => {
    if (
      !window.confirm(
        `Remove coordinator "${coordinator.fullName}"? Their referral code will stop matching new registrations.`,
      )
    )
      return;

    try {
      await axios.delete(
        getSchoolCoordinatorUrl(
          `/delete-school-coordinator/${coordinator._id}`,
        ),
      );
      setCoordinators((prev) =>
        prev.filter((item) => item._id !== coordinator._id),
      );
      toast.success('Coordinator removed');
    } catch (err) {
      console.log(err);
      toast.error('Unable to delete coordinator');
    }
  };

  const handleCopy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch (err) {
      console.log(err);
      toast.error(`Unable to copy ${label.toLowerCase()}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-rose-700">
              CUET Program
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-950">
              School Coordinators
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Manage coordinators and the referral codes they share with
              students.
            </p>
          </div>
          <Button onClick={openCreateForm}>
            <PlusCircle className="h-4 w-4" />
            Add Coordinator
          </Button>
        </div>

        <div className="mb-5 grid gap-4 sm:grid-cols-1">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:max-w-xs">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-rose-50 text-rose-700">
              <Users className="h-4 w-4" />
            </div>
            <p className="text-sm text-slate-600">Total Coordinators</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">
              {coordinators.length}
            </p>
          </div>
        </div>

        <div className="mb-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search by name, school, email, phone or referral code"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>S.No</TableHead>
                  <TableHead className="min-w-[180px]">Name</TableHead>
                  <TableHead className="min-w-[180px]">School</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Referral Code</TableHead>
                  <TableHead className="min-w-[240px]">
                    Referral Link
                  </TableHead>
                  <TableHead>Added On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={9} className="py-8 text-center">
                      Loading coordinators...
                    </TableCell>
                  </TableRow>
                )}

                {!isLoading && coordinators.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="py-8 text-center">
                      No school coordinators found.
                    </TableCell>
                  </TableRow>
                )}

                {!isLoading &&
                  coordinators.map((coordinator, index) => (
                    <TableRow key={coordinator._id}>
                      <TableCell className="font-medium">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-medium text-slate-950">
                        {coordinator.fullName}
                      </TableCell>
                      <TableCell>
                        {coordinator.schoolName || (
                          <span className="text-slate-400">Not set</span>
                        )}
                      </TableCell>
                      <TableCell>{coordinator.email || '-'}</TableCell>
                      <TableCell>{coordinator.phoneNumber || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <code className="rounded bg-slate-100 px-2 py-1 text-xs">
                            {coordinator.referralCode}
                          </code>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            onClick={() =>
                              handleCopy(
                                coordinator.referralCode,
                                'Referral code',
                              )
                            }
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="block max-w-[220px] truncate text-xs text-slate-600">
                            {getReferralLink(coordinator.referralCode)}
                          </span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 shrink-0"
                            onClick={() =>
                              handleCopy(
                                getReferralLink(coordinator.referralCode),
                                'Referral link',
                              )
                            }
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            asChild
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 shrink-0"
                          >
                            <a
                              href={getReferralLink(coordinator.referralCode)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatDate(coordinator.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditForm(coordinator)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(coordinator)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Coordinator' : 'Add Coordinator'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fullName: e.target.value }))
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="schoolName">School Name</Label>
              <Input
                id="schoolName"
                value={form.schoolName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, schoolName: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                value={form.phoneNumber}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    phoneNumber: e.target.value,
                  }))
                }
              />
            </div>

            <DialogFooter>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Coordinator'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;
