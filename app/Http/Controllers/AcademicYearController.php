<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AcademicYearController extends Controller
{
    // List academic years; hide archived by default
    public function index(Request $request)
    {
        $query = AcademicYear::query();
        if (!$request->boolean('include_archived', false)) {
            $query->where('is_archived', false);
        }
        return response()->json($query->orderBy('id', 'desc')->get());
    }

    // Create a new academic year
    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'name' => 'required|string|max:50|unique:academic_years,name',
            ]);
            $year = AcademicYear::create($data);
            return response()->json(['message' => 'Created', 'data' => $year], 201);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    // Update an existing academic year
    public function update(Request $request, AcademicYear $academic_year)
    {
        try {
            $data = $request->validate([
                'name' => 'sometimes|string|max:50|unique:academic_years,name,' . $academic_year->id,
            ]);
            $academic_year->update($data);
            return response()->json(['message' => 'Updated', 'data' => $academic_year]);
        } catch (ValidationException $e) {
            return response()->json(['message' => 'Validation failed', 'errors' => $e->errors()], 422);
        }
    }

    // Archive an academic year (soft delete behavior)
    public function destroy(AcademicYear $academic_year)
    {
        $academic_year->update(['is_archived' => true]);
        return response()->json(['message' => 'Academic year archived']);
    }

    // Restore an archived academic year
    public function restore(AcademicYear $academic_year)
    {
        $academic_year->update(['is_archived' => false]);
        return response()->json(['message' => 'Academic year restored']);
    }
}


