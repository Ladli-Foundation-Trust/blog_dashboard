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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import axios from '@/lib/axiosInstance';
import { getCuetUrl } from '@/lib/cuetApi';
import {
  Download,
  GraduationCap,
  Search,
  Trash2,
  UserX,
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

const Page = () => {
  const [registrations, setRegistrations] = useState([]);
  const [stats, setStats] = useState({ total: 0, byYear: [], referredCount: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [selected, setSelected] = useState(null);

  const getStats = async () => {
    try {
      const res = await axios.get(getCuetUrl('/get-registration-stats'));
      setStats(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  const getRegistrations = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get(getCuetUrl('/get-all-registrations'), {
        params: {
          search: search || undefined,
          appearingYear: yearFilter || undefined,
          page,
          limit: 20,
        },
      });

      setRegistrations(res.data.data.registrations || []);
      setPages(res.data.data.pages || 1);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.log(err);
      toast.error('Unable to load CUET enrollments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getStats();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      getRegistrations();
    }, 350);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, yearFilter, page]);

  useEffect(() => {
    setPage(1);
  }, [search, yearFilter]);

  const handleDelete = async (registration) => {
    if (
      !window.confirm(
        `Remove ${registration.name}'s CUET registration? This cannot be undone.`,
      )
    )
      return;

    try {
      await axios.delete(
        getCuetUrl(`/delete-registration/${registration._id}`),
      );
      setRegistrations((prev) =>
        prev.filter((item) => item._id !== registration._id),
      );
      toast.success('Registration removed');
      setSelected(null);
      getStats();
    } catch (err) {
      console.log(err);
      toast.error('Unable to delete registration');
    }
  };

  const handleExport = async () => {
    try {
      const res = await axios.get(getCuetUrl('/export-registrations'), {
        params: {
          appearingYear: yearFilter || undefined,
        },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'cuet-registrations.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.log(err);
      toast.error('Unable to export registrations');
    }
  };

  const latestYear = stats.byYear?.[0];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-rose-700">
              CUET Program
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-950">
              CUET Enrollments
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Track CUET registrations and the coordinators they came through.
            </p>
          </div>
          <Button onClick={handleExport} variant="outline">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-rose-50 text-rose-700">
              <GraduationCap className="h-4 w-4" />
            </div>
            <p className="text-sm text-slate-600">Total Registrations</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">
              {stats.total}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <Users className="h-4 w-4" />
            </div>
            <p className="text-sm text-slate-600">Via a Coordinator</p>
            <p className="mt-1 text-2xl font-bold text-slate-950">
              {stats.referredCount || 0}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-amber-50 text-amber-700">
              <GraduationCap className="h-4 w-4" />
            </div>
            <p className="text-sm text-slate-600">
              {latestYear ? `Appearing in ${latestYear._id}` : 'Latest Batch'}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-950">
              {latestYear ? latestYear.count : 0}
            </p>
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search by name, email, mobile or referral code"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-40"
          >
            <option value="">All Years</option>
            {stats.byYear?.map((entry) => (
              <option key={entry._id} value={entry._id}>
                {entry._id}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>S.No</TableHead>
                  <TableHead className="min-w-[220px]">Applicant</TableHead>
                  <TableHead>Appearing Year</TableHead>
                  <TableHead className="min-w-[180px]">School</TableHead>
                  <TableHead>Referral Code</TableHead>
                  <TableHead className="min-w-[160px]">Referred By</TableHead>
                  <TableHead>Registered On</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center">
                      Loading CUET enrollments...
                    </TableCell>
                  </TableRow>
                )}

                {!isLoading && registrations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-8 text-center">
                      No registrations found.
                    </TableCell>
                  </TableRow>
                )}

                {!isLoading &&
                  registrations.map((registration, index) => (
                    <TableRow key={registration._id}>
                      <TableCell className="font-medium">
                        {(page - 1) * 20 + index + 1}
                      </TableCell>
                      <TableCell>
                        <button
                          type="button"
                          className="text-left font-medium text-slate-950 hover:underline"
                          onClick={() => setSelected(registration)}
                        >
                          {registration.name}
                        </button>
                        <p className="text-xs text-slate-500">
                          {registration.email}
                        </p>
                        <p className="text-xs text-slate-500">
                          {registration.mobile}
                        </p>
                      </TableCell>
                      <TableCell>{registration.appearingYear}</TableCell>
                      <TableCell>
                        {registration.referralDetails?.schoolName || (
                          <span className="text-slate-400">Unknown</span>
                        )}
                      </TableCell>
                      <TableCell>{registration.referralCode || '-'}</TableCell>
                      <TableCell>
                        {registration.referralDetails?.fullName || (
                          <span className="text-slate-400">
                            No coordinator
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {formatDate(registration.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelected(registration)}
                          >
                            View
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(registration)}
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

          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
            <p className="text-sm text-slate-600">
              {total} registration{total === 1 ? '' : 's'} &middot; Page{' '}
              {page} of {pages}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= pages}
                onClick={() => setPage((prev) => Math.min(prev + 1, pages))}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-500">Email</p>
                  <p className="font-medium text-slate-950">
                    {selected.email}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Mobile</p>
                  <p className="font-medium text-slate-950">
                    {selected.mobile}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Appearing Year</p>
                  <p className="font-medium text-slate-950">
                    {selected.appearingYear}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">School</p>
                  <p className="font-medium text-slate-950">
                    {selected.referralDetails?.schoolName || '-'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Registered On</p>
                  <p className="font-medium text-slate-950">
                    {formatDate(selected.createdAt)}
                  </p>
                </div>
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Referral Coordinator
                </p>
                {selected.referralDetails ? (
                  <div className="mt-2 space-y-1 text-sm">
                    <p className="font-medium text-slate-950">
                      {selected.referralDetails.fullName}
                    </p>
                    {selected.referralDetails.email && (
                      <p className="text-slate-600">
                        {selected.referralDetails.email}
                      </p>
                    )}
                    {selected.referralDetails.phoneNumber && (
                      <p className="text-slate-600">
                        {selected.referralDetails.phoneNumber}
                      </p>
                    )}
                    <p className="text-xs text-slate-500">
                      Code: {selected.referralCode}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    {selected.referralCode
                      ? `No coordinator matches code "${selected.referralCode}".`
                      : 'No referral code was used.'}
                  </p>
                )}
              </div>
            </div>
          )}

          <DialogFooter className="sm:justify-end">
            <Button
              variant="destructive"
              onClick={() => selected && handleDelete(selected)}
            >
              <UserX className="h-4 w-4" />
              Remove Registration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;
