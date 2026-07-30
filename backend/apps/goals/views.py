"""
FinSight AI — Savings Goal Views

Endpoints:
  GET  /api/goals/                    — list all goals for user
  POST /api/goals/                    — create savings goal
  GET  /api/goals/summary/            — aggregate goal stats
  GET  /api/goals/{id}/               — retrieve goal
  PATCH /api/goals/{id}/              — update goal
  DELETE /api/goals/{id}/             — delete goal
  POST /api/goals/{id}/contribute/    — add contribution amount
"""

import datetime

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import SavingsGoal
from .serializers import ContributionSerializer, SavingsGoalSerializer


class GoalListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        goal_status = request.query_params.get("status")
        qs = SavingsGoal.objects.filter(user=request.user)

        # Optional filter by status
        if goal_status == "active":
            qs = [g for g in qs if g.status == "active"]
        elif goal_status == "completed":
            qs = [g for g in qs if g.status == "completed"]
        elif goal_status == "overdue":
            qs = [g for g in qs if g.status == "overdue"]

        serializer = SavingsGoalSerializer(qs, many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request):
        serializer = SavingsGoalSerializer(
            data=request.data, context={"request": request}
        )
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST
            )
        goal = serializer.save()
        return Response(
            SavingsGoalSerializer(goal, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class GoalDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def _get_object(self, pk, user):
        try:
            return SavingsGoal.objects.get(pk=pk, user=user), None
        except SavingsGoal.DoesNotExist:
            return None, Response(
                {"error": "Goal not found."}, status=status.HTTP_404_NOT_FOUND
            )

    def get(self, request, pk):
        goal, err = self._get_object(pk, request.user)
        if err:
            return err
        return Response(SavingsGoalSerializer(goal, context={"request": request}).data)

    def patch(self, request, pk):
        goal, err = self._get_object(pk, request.user)
        if err:
            return err
        serializer = SavingsGoalSerializer(
            goal, data=request.data, partial=True, context={"request": request}
        )
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST
            )
        goal = serializer.save()
        return Response(SavingsGoalSerializer(goal, context={"request": request}).data)

    def delete(self, request, pk):
        goal, err = self._get_object(pk, request.user)
        if err:
            return err
        goal.delete()
        return Response(
            {"message": "Goal deleted successfully."}, status=status.HTTP_200_OK
        )


class GoalContributeView(APIView):
    """
    POST /api/goals/{id}/contribute/
    Body: { "amount": <positive decimal> }
    Adds the contribution to current_amount and auto-completes if target is reached.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            goal = SavingsGoal.objects.get(pk=pk, user=request.user)
        except SavingsGoal.DoesNotExist:
            return Response(
                {"error": "Goal not found."}, status=status.HTTP_404_NOT_FOUND
            )

        if goal.is_completed:
            return Response(
                {"error": "This goal is already completed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = ContributionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST
            )

        goal.current_amount += serializer.validated_data["amount"]
        goal.check_and_mark_completed()
        goal.save(update_fields=["current_amount", "is_completed", "updated_at"])

        return Response(SavingsGoalSerializer(goal, context={"request": request}).data)


class GoalSummaryView(APIView):
    """
    GET /api/goals/summary/

    Returns:
      - total_goals
      - active_goals
      - completed_goals
      - overdue_goals
      - total_saved    (sum of current_amount)
      - total_target   (sum of target_amount)
      - goals          (all goals, for dashboard widget)
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        all_goals = list(SavingsGoal.objects.filter(user=request.user))
        active = [g for g in all_goals if g.status == "active"]
        completed = [g for g in all_goals if g.status == "completed"]
        overdue = [g for g in all_goals if g.status == "overdue"]

        total_saved = sum(float(g.current_amount) for g in all_goals)
        total_target = sum(float(g.target_amount) for g in all_goals)

        # Top 3 active goals for dashboard widget
        top_active = SavingsGoalSerializer(
            active[:3], many=True, context={"request": request}
        ).data

        return Response(
            {
                "total_goals": len(all_goals),
                "active_goals": len(active),
                "completed_goals": len(completed),
                "overdue_goals": len(overdue),
                "total_saved": round(total_saved, 2),
                "total_target": round(total_target, 2),
                "top_active_goals": top_active,
            }
        )
